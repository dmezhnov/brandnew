import { getLockedIds } from './get-locked-ids.ts';

/** The versions of every package in the text of Cargo.lock or bun.lock, by its name. */
export function getLocked(file: string, text: string): Map<string, string[]> {
    const found: Map<string, string[]> = new Map<string, string[]>();

    for (const id of getLockedIds(file, text)) {
        const at: number = id.lastIndexOf('@');
        const name: string = id.slice(0, at);
        const versions: string[] = [
            ...(found.get(name) ?? []),
            id.slice(at + 1),
        ];

        found.set(name, [...new Set(versions)].sort());
    }

    return found;
}
