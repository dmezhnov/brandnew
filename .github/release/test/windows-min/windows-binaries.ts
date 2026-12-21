import { BINARIES } from '../../publish/package/binaries.ts';

/** The file names of the programs on Windows. */
export const WINDOWS_BINARIES: string[] = BINARIES.map((name) => `${name}.exe`);
