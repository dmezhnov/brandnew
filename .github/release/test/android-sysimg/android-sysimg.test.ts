import { describe, expect, test } from 'bun:test';
import { readlink } from 'node:fs/promises';
import { entries } from './entries.ts';
import { getPlan } from './get-plan.ts';
import type { Plan } from './plan.ts';
import { swap } from './swap.ts';
import { makeImage } from './testing/make-image.ts';
import { writeTree } from './testing/write-tree.ts';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';

describe('android system image swap: plan', () => {
    test('replaces every installed entry but libc++_shared.so', () => {
        const plan: Plan = getPlan(
            [
                '/bin/linker64',
                '/bin/sh',
                '/lib64/libc.so',
                '/lib64/libc++_shared.so',
            ],
            new Set([
                '/bin/linker64',
                '/bin/sh',
                '/lib64/libc.so',
                '/lib64/libm.so',
            ]),
        );

        expect(plan).toEqual({
            copy: ['/bin/linker64', '/bin/sh', '/lib64/libc.so'],
            remove: [],
        });
    });

    test('an entry the old image lacks is removed, as on that Android version', () => {
        const plan: Plan = getPlan(
            ['/bin/linker', '/lib/libc.so', '/lib/libvulkan.so'],
            new Set(['/bin/linker', '/lib/libc.so']),
        );

        expect(plan.remove).toEqual(['/lib/libvulkan.so']);
        expect(plan.copy).toEqual(['/bin/linker', '/lib/libc.so']);
    });

    test('an image without the loader fails', () => {
        expect(() =>
            getPlan(['/bin/linker', '/lib/libc.so'], new Set(['/lib/libc.so'])),
        ).toThrow('no loader');
    });

    test('an image without libc fails', () => {
        expect(() =>
            getPlan(
                ['/bin/linker64', '/lib64/libc.so'],
                new Set(['/bin/linker64']),
            ),
        ).toThrow('no libc');
    });

    test('nothing installed means no loader to replace: fails', () => {
        expect(() => getPlan([], new Set(['/bin/linker']))).toThrow(
            'no loader',
        );
    });
});

// A real ext4 image (mke2fs -d) and a fake root: the I/O path without sudo.
describe('android system image swap: real ext4 image', () => {
    test('copies files and symlinks as they are, removes what the image lacks', async () => {
        await inTempDir(async (dir) => {
            const img: string = await makeImage(dir, {
                '/bin/linker64': 'old loader',
                '/bin/sh': 'old sh',
                '/lib64/libc.so': 'old libc',
                '/lib64/libGLESv2.so': 'old gles2',
                '/lib64/libGLESv3.so': '->libGLESv2.so',
                '/lib64/libextra.so': 'not installed by sct',
            });
            const root: string = `${dir}/root`;

            await writeTree(root, {
                '/bin/linker64': 'new loader',
                '/bin/sh': 'new sh',
                '/lib64/libc.so': 'new libc',
                '/lib64/libGLESv2.so': 'new gles2',
                '/lib64/libGLESv3.so': 'new gles3, a file',
                '/lib64/libvulkan.so': 'new vulkan',
                '/lib64/libc++_shared.so': 'ndk',
                '/lib64/libold.so': '->libvulkan.so',
            });

            const plan: Plan = await swap(img, root, `${dir}/work`);

            expect(plan.remove).toEqual([
                '/lib64/libold.so',
                '/lib64/libvulkan.so',
            ]);
            expect(await entries(root)).toEqual([
                '/bin/linker64',
                '/bin/sh',
                '/lib64/libGLESv2.so',
                '/lib64/libGLESv3.so',
                '/lib64/libc++_shared.so',
                '/lib64/libc.so',
            ]);

            const read: (path: string) => Promise<string> = (path: string) =>
                Bun.file(`${root}${path}`).text();

            expect(await read('/bin/linker64')).toBe('old loader');
            expect(await read('/lib64/libc.so')).toBe('old libc');
            expect(await readlink(`${root}/lib64/libGLESv3.so`)).toBe(
                'libGLESv2.so',
            );
            expect(await read('/lib64/libc++_shared.so')).toBe('ndk');
        });
    });

    test('a 32-bit image without /lib64 works', async () => {
        await inTempDir(async (dir) => {
            const img: string = await makeImage(dir, {
                '/bin/linker': 'old',
                '/lib/libc.so': 'old libc',
            });
            const root: string = `${dir}/root`;

            await writeTree(root, {
                '/bin/linker': 'new',
                '/lib/libc.so': 'new libc',
            });

            const plan: Plan = await swap(img, root, `${dir}/work`);

            expect(plan).toEqual({
                copy: ['/bin/linker', '/lib/libc.so'],
                remove: [],
            });
            expect(await Bun.file(`${root}/bin/linker`).text()).toBe('old');
        });
    });
});
