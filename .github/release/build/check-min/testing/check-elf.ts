import { checkProgram } from '../check-program.ts';
import type { FakeProgram } from './fake-program.ts';
import { getFakeProgram } from './get-fake-program.ts';

/** Checks a fake 64-bit little-endian program against the min of an OS that has libc.so. */
export const checkElf: (
    os: string,
    min: string,
    fields: FakeProgram,
) => string = (os: string, min: string, fields: FakeProgram): string =>
    checkProgram(getFakeProgram(true, true, fields), {
        os,
        min,
        built_for: '',
        libs: ['libc.so*'],
    });
