import { afterEach, describe, expect, test } from 'bun:test';
import { getArchiveName } from './get-archive-name.ts';
import { docs } from './testing/docs.ts';
import { getLayout } from './testing/get-layout.ts';
import { listing } from './testing/listing.ts';
import { packBuild } from './testing/pack-build.ts';
import { tmp } from './testing/tmp.ts';
import { zipListing } from './testing/zip-listing.ts';

afterEach(async () => {
    await Bun.$`rm -rf ${tmp}`.quiet();
});

describe('release package', () => {
    test('names: tar.gz by default, zip for windows', () => {
        for (const [triple, extension] of [
            ['x86_64-unknown-linux-gnu', 'tar.gz'],
            ['x86_64-pc-windows-msvc', 'zip'],
            ['x86_64-pc-cygwin', 'tar.gz'],
        ] as const)
            expect(getArchiveName(triple, '0.1.0').file).toBe(
                `brandnew-${triple}-v0.1.0.${extension}`,
            );
    });

    test('archive holds the binaries and docs under brandnew-<triple>-v<version>/', async () => {
        const out: string = await packBuild('aarch64-unknown-linux-musl', [
            'new',
            'brandnew',
        ]);
        const dir: string = 'brandnew-aarch64-unknown-linux-musl-v0.1.0';

        expect(await listing(out)).toEqual(getLayout(dir, ['brandnew', 'new']));
    });

    test('windows zip: intact, right layout, executables keep their mode', async () => {
        const binaries: string[] = ['new.exe', 'brandnew.exe'];
        const out: string = await packBuild('x86_64-pc-windows-msvc', binaries);

        expect(out).toEndWith('.zip');

        const check: Bun.$.ShellOutput = await Bun.$`unzip -t ${out}`
            .quiet()
            .nothrow();

        expect(check.exitCode).toBe(0);

        const dir: string = 'brandnew-x86_64-pc-windows-msvc-v0.1.0';
        const lines: string[] = await zipListing(out);

        expect(lines.map((l) => l.split(/\s+/).at(-1)).sort()).toEqual(
            getLayout(dir, binaries),
        );
        expect(lines.find((l) => l.endsWith('/new.exe'))).toStartWith(
            '-rwxr-xr-x',
        );

        await Bun.$`unzip -q ${out} -d ${tmp}/x`.quiet();

        const read: (f: string) => Promise<string> = (f: string) =>
            Bun.file(`${tmp}/x/${dir}/${f}`).text();

        expect(await read('new.exe')).toBe('binary new.exe');
        expect(await read('LICENSE')).toBe(
            await Bun.file(`${docs}/LICENSE`).text(),
        );
    });

    test('keeps the .exe suffix the build produced', async () => {
        const out: string = await packBuild('x86_64-pc-cygwin', [
            'new.exe',
            'brandnew.exe',
        ]);
        const names: string[] = await listing(out);

        expect(names.filter((f) => f.endsWith('.exe')).length).toBe(2);
    });

    test('a missing binary fails', async () => {
        await expect(
            packBuild('x86_64-unknown-linux-gnu', ['new']),
        ).rejects.toThrow('exactly one of brandnew');
    });

    test('both new and new.exe is ambiguous and fails', async () => {
        await expect(
            packBuild('x86_64-unknown-linux-gnu', [
                'new',
                'new.exe',
                'brandnew',
            ]),
        ).rejects.toThrow('exactly one');
    });

    test('a malformed version fails', async () => {
        await expect(
            packBuild('x86_64-unknown-linux-gnu', ['new', 'brandnew'], 'v0.1'),
        ).rejects.toThrow('version');
    });
});
