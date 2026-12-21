import { describe, expect, test } from 'bun:test';
import { checkProgram } from './check-program.ts';
import { getElfNeeds } from './get-elf-needs.ts';
import type { Needs } from './needs.ts';
import { checkElf } from './testing/check-elf.ts';
import { getFakeMacho } from './testing/get-fake-macho.ts';
import { getFakePe } from './testing/get-fake-pe.ts';
import { getFakeProgram } from './testing/get-fake-program.ts';

describe('what an ELF program needs', () => {
    for (const [is64, le] of [
        [true, true],
        [false, true],
        [true, false],
        [false, false],
    ] as const)
        test(`libraries, the newest symbol version, the note, 64-bit: ${is64}, little-endian: ${le}`, () => {
            const needs: Needs = getElfNeeds(
                getFakeProgram(is64, le, {
                    libs: ['libthr.so.3', 'libc.so.7'],
                    versions: ['FBSD_1.6', 'FBSD_1.10', 'FBSD_1.2', 'GCC_3.0'],
                    note: ['FreeBSD', 1204000],
                }),
            );

            expect(needs.libs).toEqual(['libthr.so.3', 'libc.so.7']);
            expect([...needs.versions]).toEqual([
                ['FBSD', [1, 10]],
                ['FreeBSD', [1204000]],
            ]);
        });
});

describe('a program for its oldest version is fine, for a newer one is an error', () => {
    test.each([
        ['linux', 'glibc 2.17', 'GLIBC_2.17', 'GLIBC_2.18'],
        ['linux', 'glibc 2.17', 'GLIBC_2.2.5', 'GLIBC_2.34'],
        ['freebsd', '12.0', 'FBSD_1.5', 'FBSD_1.6'],
        // The programs of v0.1.0 did not start on 13.0 and did on 13.1.
        ['freebsd', '13.1', 'FBSD_1.7', ''],
        ['freebsd', '13.0', 'FBSD_1.6', 'FBSD_1.7'],
        ['illumos', 'r151044', 'ILLUMOS_0.28', ''],
        ['illumos', 'r151042', '', 'ILLUMOS_0.28'],
    ])('%s %s: %s, %s', (os, min, fine, newer) => {
        if (fine)
            expect(checkElf(os, min, { versions: [fine] })).toContain(
                fine.replace('_', ' '),
            );

        if (newer)
            expect(() => checkElf(os, min, { versions: [newer] })).toThrow(
                `newer than ${min}`,
            );
    });

    test.each([
        ['android', '5.0', 'Android', 21, 0],
        ['freebsd', '13.1', 'FreeBSD', 1305000, 1400097],
        ['netbsd', '9.0', 'NetBSD', 904000000, 1000000000],
        ['dragonfly', '6.4.0', 'DragonFly', 600401, 700000],
    ])('%s %s: note %s %d, %d', (os, min, name, fine, newer) => {
        expect(checkElf(os, min, { note: [name, fine] })).toBe(
            `${name} ${fine}`,
        );

        if (newer)
            expect(() => checkElf(os, min, { note: [name, newer] })).toThrow(
                `newer than ${min}`,
            );
    });

    test('a version that is in no table is an error, not a pass', () => {
        expect(() =>
            checkElf('freebsd', '13.1', { versions: ['FBSD_1.8'] }),
        ).toThrow('FBSD_1.8: unknown which release');
        expect(() =>
            checkElf('android', '5.0', { note: ['Android', 24] }),
        ).toThrow('Android API 24: unknown which release');
    });

    test('a program without a version is an error where the OS has them', () => {
        expect(() => checkElf('linux', 'glibc 2.17', {})).toThrow(
            'does not tell its OS version: no GLIBC',
        );
        expect(checkElf('solaris', 'max', {})).toBe('static');
    });

    test('macOS: built_for counts, not min', () => {
        const entry: {
            os: string;
            min: string;
            built_for: string;
            libs: string[];
        } = {
            os: 'macos',
            min: '15',
            built_for: '10.12',
            libs: ['/usr/lib/libSystem.B.dylib'],
        };
        const [lib = '']: string[] = entry.libs;

        for (const isOld of [true, false]) {
            expect(
                checkProgram(getFakeMacho([10, 12], lib, isOld), entry),
            ).toBe(`macOS 10.12, ${lib}`);
            expect(() =>
                checkProgram(getFakeMacho([10, 13], lib, isOld), entry),
            ).toThrow('needs macOS 10.13, newer than 10.12');
        }

        expect(() =>
            checkProgram(getFakeMacho([10, 12], '/opt/x.dylib', false), entry),
        ).toThrow('not a part of the system: /opt/x.dylib');
    });
});

describe('the libraries of a program', () => {
    test('a library that is not a part of the system is an error', () => {
        const versions: string[] = ['GLIBC_2.17'];

        expect(
            checkElf('linux', 'glibc 2.17', { libs: ['libc.so.6'], versions }),
        ).toBe('GLIBC 2.17, libc.so.6');
        expect(() =>
            checkElf('linux', 'glibc 2.17', {
                libs: ['libc.so.6', 'libssl.so.3'],
                versions,
            }),
        ).toThrow('not a part of the system: libssl.so.3');
    });

    test('a static program needs none', () => {
        expect(checkElf('linux', 'static', {})).toBe('static');
        expect(() =>
            checkElf('linux', 'static', { libs: ['libc.so'] }),
        ).toThrow('not static, needs libc.so');
    });

    test.each([true, false])('Windows, 64-bit: %p', (is64) => {
        const entry: {
            os: string;
            min: string;
            built_for: string;
            libs: string[];
        } = {
            os: 'windows',
            min: 'Server 2016',
            built_for: '',
            libs: ['kernel32.dll', 'api-ms-win-crt-*.dll'],
        };
        const dlls: string[] = [
            'KERNEL32.dll',
            'kernel32.dll',
            'api-ms-win-crt-a.dll',
        ];

        expect(checkProgram(getFakePe(is64, dlls), entry)).toBe(
            'kernel32.dll, api-ms-win-crt-a.dll',
        );
        expect(() =>
            checkProgram(getFakePe(is64, [...dlls, 'VCRUNTIME140.dll']), entry),
        ).toThrow('not a part of the system: vcruntime140.dll');
    });
});

test('a file of another kind is an error', () => {
    expect(() =>
        checkProgram(new Uint8Array(0x100), {
            os: 'linux',
            min: 'static',
            built_for: '',
            libs: [],
        }),
    ).toThrow('unknown kind of program');
});
