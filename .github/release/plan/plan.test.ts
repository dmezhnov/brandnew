import { describe, expect, test } from 'bun:test';
import { plan } from './plan.ts';
import { rustcCfg } from './rustc-cfg.ts';
import { expectRejected } from './testing/expect-rejected.ts';
import { fakeCfg } from './testing/fake-cfg.ts';
import { families } from './testing/families.ts';
import { getBsd } from './testing/get-bsd.ts';
import { getEntries } from './testing/get-entries.ts';
import { getTarget } from './testing/get-target.ts';
import { getZig } from './testing/get-zig.ts';
import { image } from './testing/image.ts';
import { unset } from './testing/unset.ts';

describe('release plan', () => {
    test('groups by the job of the family, family runner by default, target runner overrides', async () => {
        const m = await plan(
            [
                getTarget('linux', { tier: 1 }),
                getTarget('macos', { triple: 'b', runner: 'mac-arm' }),
            ],
            families,
            fakeCfg,
        );

        expect(Object.keys(m).sort()).toEqual(['cross', 'empty', 'vm']);
        expect(m.cross).toEqual([
            {
                ...unset,
                triple: 'a',
                tier: 1,
                runner: 'ubuntu',
                os: 'os-of-a',
                arch: 'arch-of-a',
                dt_flags_1: '',
            },
            {
                ...unset,
                triple: 'b',
                tier: 2,
                runner: 'mac-arm',
                os: 'os-of-b',
                arch: 'arch-of-b',
                dt_flags_1: 'NOW,NODELETE',
            },
        ]);
    });

    test('a job without targets gets an empty list (the workflow skips it)', async () => {
        const m = await plan([getTarget('linux')], families, fakeCfg);

        expect(m.empty).toEqual([]);
    });

    test('a family without a job is rejected', async () => {
        await expect(
            plan([], { linux: { runner: 'ubuntu', job: '' } }, fakeCfg),
        ).rejects.toThrow('has no job');
    });

    test('old_image passes through where the family requires it', async () => {
        const old_image = 'https://x/i.zip';
        const [e] = await getEntries(getTarget('android', { old_image }));

        expect(e?.old_image).toBe(old_image);
    });

    test('a target of an old_image_required family without old_image is rejected', async () => {
        await expectRejected('requires old_image', getTarget('android'));
    });

    test('old_image that is not an https URL is rejected', async () => {
        await expectRejected(
            'https URL',
            getTarget('android', { old_image: 'http://x/i.zip' }),
        );
    });

    test('old_image outside an old_image_required family is rejected', async () => {
        await expectRejected(
            'has no old_image_required',
            getTarget('linux', { old_image: 'https://x/i.zip' }),
        );
    });

    test('msys2 passes through on a Windows runner', async () => {
        const [e] = await getEntries(
            getTarget('windows', { msys2: 'MINGW32' }),
        );

        expect(e?.msys2).toBe('MINGW32');
    });

    test('an unknown msys2 environment is rejected', async () => {
        await expectRejected(
            'unknown msys2',
            getTarget('windows', { msys2: 'mingw32' }),
        );
    });

    test('msys2 on a non-Windows runner is rejected', async () => {
        await expectRejected(
            'Windows runner',
            getTarget('linux', { msys2: 'MINGW32' }),
        );
    });

    test('zig_sibling passes through when it names a target of the family built without zig', async () => {
        const entries = await getEntries(
            getTarget('linux', { zig_sibling: 'b' }),
            getTarget('linux', { triple: 'b' }),
        );

        expect(entries.map((e) => e.zig_sibling)).toEqual(['b', '']);
    });

    test('a zig_sibling that is unknown, of another family or itself built with zig is rejected', async () => {
        const a = getTarget('linux', { zig_sibling: 'b' });

        for (const others of [
            [],
            [getTarget('windows', { triple: 'b' })],
            [getTarget('linux', { triple: 'b', zig_sibling: 'a' })],
        ])
            await expectRejected('zig_sibling "b"', a, ...others);
    });

    test('zig_target carries the glibc of a gnu target, which must be named', async () => {
        const b = getTarget('linux', { triple: 'b' });

        for (const [target, expected] of [
            [getZig('arm-linux-gnueabihf', '2.17'), 'arm-linux-gnueabihf.2.17'],
            [getZig('ppc-linux-musl'), 'ppc-linux-musl'],
        ] as const) {
            const entries = await getEntries(target, b);

            expect(entries.map((e) => e.zig_target)).toEqual([expected, '']);
        }

        for (const [message, target] of [
            ['needs zig_glibc', getZig('arm-linux-gnueabihf')],
            ['needs zig_glibc', getZig('arm-linux-gnueabihf', '2')],
            ['zig_glibc is', getZig('ppc-linux-musl', '2.17')],
        ] as const)
            await expectRejected(message, target, b);
    });

    test('test_runner names a runner script of .github/release', async () => {
        const test_runner = 'test/x32-runner/x32-runner.bun.ts';
        const [e] = await getEntries(getTarget('linux', { test_runner }));

        expect(e?.test_runner).toBe(test_runner);
    });

    test('a test_runner that is not a runner script there is rejected', async () => {
        for (const test_runner of [
            'test/nope-runner/nope-runner.bun.ts',
            'test/vm-tests/vm-tests.bun.ts',
            '../test/x32-runner/x32-runner.bun.ts',
        ])
            await expectRejected(
                'test_runner',
                getTarget('linux', { test_runner }),
            );
    });

    test('a VM family passes on the guest and the toolchain image', async () => {
        const [e] = await getEntries(
            getTarget('bsd', { vm_arch: 'sparc64', toolchain_image: image }),
        );

        expect(e?.vm).toEqual({
            os: 'netbsd',
            release: '11.1',
            arch: 'sparc64',
            cpu: '',
            libs: [],
            root: null,
        });
        expect(e?.toolchain_image).toBe(image);
    });

    test('a VM family requires vm_arch and an image pinned by digest', async () => {
        await expectRejected(
            'requires vm_arch',
            getTarget('bsd', { toolchain_image: image }),
        );

        for (const toolchain_image of [undefined, 'ghcr.io/x/y:z'])
            await expectRejected(
                'requires toolchain_image',
                getTarget('bsd', { vm_arch: 'x86_64', toolchain_image }),
            );
    });

    test('vm_arch and toolchain_image outside a VM family are rejected', async () => {
        for (const fields of [
            { vm_arch: 'x86_64' },
            { vm_cpu: 'cortex-a72' },
            { vm_libs: ['lib/libc.so.7'] },
            { vm_root: { url: 'https://x', sha512: '0'.repeat(128) } },
            { static_link: true },
            { sysroot_image: { url: 'https://x', sha512: '0'.repeat(128) } },
            { libc_image: { url: 'https://x', sha256: '0'.repeat(64) } },
            { toolchain_image: image },
        ])
            await expectRejected('has no vm', getTarget('linux', fields));
    });

    test('sysroot_image replaces toolchain_image', async () => {
        const sysroot_image = {
            url: 'https://x/a.xz',
            sha512: 'a'.repeat(128),
        };
        const [e] = await getEntries(getBsd({ sysroot_image }));

        expect(e?.sysroot_image).toEqual(sysroot_image);
        expect(e?.toolchain_image).toBe('');
        await expectRejected(
            'exclude each other',
            getBsd({ sysroot_image, toolchain_image: image }),
        );
        await expectRejected(
            'sysroot_image needs',
            getBsd({ sysroot_image: { ...sysroot_image, sha512: 'a' } }),
        );
    });

    test('vm_root, static_link and libc_image reach the job', async () => {
        const toolchain_image = image;
        const vm_root = { url: 'https://x/base.tgz', sha512: 'a'.repeat(128) };
        const libc_image = {
            url: 'https://x/r.img.zst',
            sha256: 'b'.repeat(64),
        };
        const [e] = await getEntries(
            getBsd({ toolchain_image, vm_root, static_link: true, libc_image }),
        );

        expect(e?.vm?.root).toEqual(vm_root);
        expect(e?.static_link).toBe(true);
        expect(e?.libc_image).toEqual(libc_image);
        await expectRejected(
            'libc_image needs',
            getBsd({
                toolchain_image,
                libc_image: { ...libc_image, sha256: 'b' },
            }),
        );

        for (const bad of [{ url: 'http://x' }, { sha512: 'a' }])
            await expectRejected(
                'vm_root needs',
                getBsd({ toolchain_image, vm_root: { ...vm_root, ...bad } }),
            );
    });

    test('a paused family gets no jobs but its targets are still checked', async () => {
        const paused = { linux: { ...families.linux, paused: true } };
        const t = getTarget('linux');

        expect((await plan([t], paused, fakeCfg)).cross).toEqual([]);

        for (const [message, targets] of [
            ['duplicate', [t, t]],
            ['has no vm', [getTarget('linux', { static_link: true })]],
        ] as const)
            await expect(plan([...targets], paused, fakeCfg)).rejects.toThrow(
                message,
            );
    });

    test('unknown family is rejected', async () => {
        await expectRejected('unknown family', getTarget('beos'));
    });

    test('duplicate triple is rejected', async () => {
        const t = getTarget('linux');

        await expectRejected('duplicate', t, t);
    });

    test('rustcCfg reads target_os and target_arch from the real rustc', async () => {
        expect(await rustcCfg('aarch64-linux-android')).toEqual({
            os: 'android',
            arch: 'aarch64',
        });
        expect(await rustcCfg('x86_64-unknown-linux-ohos')).toEqual({
            os: 'linux',
            arch: 'x86_64',
        });
    });

    test('rustcCfg fails on an unknown triple', async () => {
        await expect(rustcCfg('nonsense-unknown-nowhere')).rejects.toThrow(
            'failed',
        );
    });
});
