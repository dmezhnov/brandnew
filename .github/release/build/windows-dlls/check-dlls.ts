import { getDlls } from './get-dlls.ts';
import { WINDOWS_DLLS } from './windows-dlls.ts';

/** The DLLs a program needs; one that is not a part of Windows is an error. */
export function checkDlls(program: Uint8Array): string[] {
    const dlls = getDlls(program);
    const foreign = dlls.filter((dll) => !WINDOWS_DLLS.test(dll));

    if (foreign.length)
        throw new Error(`not a part of Windows: ${foreign.join(' ')}`);

    return dlls;
}
