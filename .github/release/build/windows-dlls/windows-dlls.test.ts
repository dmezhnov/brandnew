import { describe, expect, test } from 'bun:test';
import { checkDlls } from './check-dlls.ts';
import { getFakePe } from './testing/get-fake-pe.ts';

describe.each([true, false])('the DLLs of a program, 64-bit: %p', (is64) => {
    test('those of Windows are fine, each is named once', () => {
        const dlls = ['KERNEL32.dll', 'kernel32.dll', 'ntdll.dll'];

        expect(checkDlls(getFakePe(is64, dlls))).toEqual([
            'kernel32.dll',
            'ntdll.dll',
        ]);
    });

    test('any other is an error that names it', () => {
        const dlls = ['KERNEL32.dll', 'VCRUNTIME140.dll', 'libgcc_s_seh-1.dll'];

        expect(() => checkDlls(getFakePe(is64, dlls))).toThrow(
            'not a part of Windows: vcruntime140.dll libgcc_s_seh-1.dll',
        );
    });
});

test('a file of another kind is an error', () => {
    expect(() => checkDlls(new Uint8Array(0x100))).toThrow(
        'not a Windows program',
    );
});
