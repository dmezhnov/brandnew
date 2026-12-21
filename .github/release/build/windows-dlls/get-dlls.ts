import { openPe } from './open-pe.ts';

/** The names in the import table of a Windows program, in lower case, each once. */
export function getDlls(program: Uint8Array): string[] {
    const { getInt, getText, getOffset, importTable } = openPe(program);
    const dlls = new Set<string>();

    if (!importTable) throw new Error('no import table');

    for (let entry = getOffset(importTable); ; entry += 20) {
        const name = getInt(entry + 12);

        if (!name) return [...dlls];
        dlls.add(getText(getOffset(name)).toLowerCase());
    }
}
