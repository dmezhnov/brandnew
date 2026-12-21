import { afterEach, describe, expect, test } from 'bun:test';
import { clearFlags } from './clear-flags.ts';
import { DF_1 } from './df-1.ts';
import { getMask } from './get-mask.ts';
import { ANDROID_7 } from './testing/android-7.ts';
import { buildFresh } from './testing/build-fresh.ts';
import { getFakeElf } from './testing/get-fake-elf.ts';
import { tmp } from './testing/tmp.ts';

afterEach(async () => {
    await Bun.$`rm -rf ${tmp}`.quiet();
});

describe('DT_FLAGS_1 cleaner', () => {
    for (const [is64, le] of [
        [true, true],
        [false, true],
        [true, false],
        [false, false],
    ] as const)
        test(`clears PIE, keeps NOW: ${is64 ? 'ELF64' : 'ELF32'} ${le ? 'LE' : 'BE'}`, () => {
            const elf: Uint8Array = getFakeElf(is64, le, DF_1.NOW | DF_1.PIE);

            expect(clearFlags(elf, ANDROID_7)).toEqual({
                before: 0x08000001,
                after: 0x1,
            });
            expect(clearFlags(elf, ANDROID_7)).toEqual({
                before: 0x1,
                after: 0x1,
            });
        });

    for (const name of ['new', 'brandnew'])
        test(`the real ${name}: readelf shows only NOW afterwards and it still runs`, async () => {
            const exe: string = await buildFresh(name);
            const out: string =
                await Bun.$`bun ${import.meta.dir}/elf-flags.bun.ts NOW,GLOBAL,NODELETE ${exe}`.text();

            expect(out).toContain('0x8000001 -> 0x1');

            const flags: string = await Bun.$`readelf -d ${exe}`.text();

            expect(flags).toMatch(/\(FLAGS_1\)\s+Flags: NOW\s*$/m);
            expect(
                (await Bun.$`${exe} --help`.quiet().nothrow()).exitCode,
            ).toBe(0);
        }, 600_000); // a fresh checkout builds the release profile from scratch

    test('not an ELF, unknown flag name', () => {
        expect(() => clearFlags(new Uint8Array(64), ANDROID_7)).toThrow(
            'not an ELF',
        );
        expect(() => getMask(['NOPE'])).toThrow('unknown DF_1 flag');
    });

    test('no DT_FLAGS_1: left alone', () => {
        const elf: Uint8Array = getFakeElf(true, true, 0);

        new DataView(elf.buffer).setBigUint64(64 + 56 + 16, 0n, true); // DT_FLAGS_1 -> DT_NULL

        const copy: Uint8Array<ArrayBuffer> = elf.slice();

        expect(clearFlags(elf, ANDROID_7)).toBeNull();
        expect(elf).toEqual(copy);
    });
});
