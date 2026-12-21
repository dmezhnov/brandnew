import { getDlls } from './get-dlls.ts';
import { getElfNeeds } from './get-elf-needs.ts';
import { getMachoNeeds } from './get-macho-needs.ts';
import type { Needs } from './needs.ts';

/** What a program of any OS asks of the system, read from the file. */
export function getNeeds(bytes: Uint8Array): Needs {
    const magic: string = Buffer.from(bytes.subarray(0, 4)).toString('hex');

    if (magic === '7f454c46') return getElfNeeds(bytes);
    if (magic === 'cffaedfe') return getMachoNeeds(bytes);

    if (magic.startsWith('4d5a'))
        return { libs: getDlls(bytes), versions: new Map() };

    throw new Error(`unknown kind of program, it starts with ${magic}`);
}
