import { afterEach, describe, expect, test } from 'bun:test';
import { collect } from './collect.ts';
import { dist } from './testing/dist.ts';
import { linux } from './testing/linux.ts';
import { out } from './testing/out.ts';
import { tmp } from './testing/tmp.ts';
import { win } from './testing/win.ts';
import { writeArchives } from './testing/write-archives.ts';

afterEach(async () => {
    await Bun.$`rm -rf ${tmp}`.quiet();
});

describe('release assets', () => {
    test('copies the listed archives and writes SHA256SUMS that sha256sum -c accepts', async () => {
        await writeArchives(linux, win);

        const files: string[] = await collect(
            '0.1.0',
            ['x86_64-unknown-linux-gnu', 'x86_64-pc-windows-msvc'],
            dist,
            out,
        );

        expect(files).toEqual([win, linux, 'SHA256SUMS']);

        const check: Bun.$.ShellOutput = await Bun.$`sha256sum -c SHA256SUMS`
            .cwd(out)
            .quiet()
            .nothrow();

        expect(check.exitCode).toBe(0);
        expect(check.stdout.toString()).toContain(`${linux}: OK`);
    });

    test('an archive of a target outside the list stays out', async () => {
        await writeArchives(linux, win);
        await collect('0.1.0', ['x86_64-unknown-linux-gnu'], dist, out);
        expect(await Bun.file(`${out}/${win}`).exists()).toBe(false);
        expect(await Bun.file(`${out}/SHA256SUMS`).text()).not.toContain(win);
    });

    test('a listed target without its archive fails', async () => {
        await writeArchives(linux);
        await expect(
            collect('0.1.0', ['x86_64-pc-windows-msvc'], dist, out),
        ).rejects.toThrow('is missing');
    });

    test('an archive of another version does not count', async () => {
        await writeArchives(linux);
        await expect(
            collect('0.2.0', ['x86_64-unknown-linux-gnu'], dist, out),
        ).rejects.toThrow('is missing');
    });

    test('an empty publish list fails', async () => {
        await expect(collect('0.1.0', [], dist, out)).rejects.toThrow('empty');
    });
});
