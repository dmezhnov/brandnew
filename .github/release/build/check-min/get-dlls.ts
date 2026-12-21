import { openPe } from './open-pe.ts';
import type { Pe } from './pe.ts';

/** The names in the import table of a Windows program, in lower case, each once. */
export function getDlls(program: Uint8Array): string[] {
    const { getInt, getText, getOffset, importTable }: Pe = openPe(program);
    const dlls: Set<string> = new Set<string>();

    if (!importTable) throw new Error('no import table');

    for (let entry: number = getOffset(importTable); ; entry += 20) {
        const name: number = getInt(entry + 12);

        if (!name) return [...dlls];
        dlls.add(getText(getOffset(name)).toLowerCase());
    }
}
