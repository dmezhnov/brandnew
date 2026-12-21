import { clearFlags } from './clear-flags.ts';
import { getHex } from './get-hex.ts';

/** Clears the flags of one file; returns what it did. */
export async function clearFile(
    path: string,
    allowedMask: number,
): Promise<string> {
    const elf: Uint8Array<ArrayBuffer> = new Uint8Array(
        await Bun.file(path).arrayBuffer(),
    );
    const r: { before: number; after: number } | null = clearFlags(
        elf,
        allowedMask,
    );

    if (!r) return 'no DT_FLAGS_1';
    if (r.before !== r.after) await Bun.write(path, elf);
    return `DT_FLAGS_1 ${getHex(r.before)} -> ${getHex(r.after)}`;
}
