import type { Target } from './config/target.ts';

/** Throws when a triple is listed twice. */
export function checkUnique(targets: Target[]): void {
    const seen: Set<string> = new Set<string>();

    for (const { triple } of targets) {
        if (seen.has(triple)) throw new Error(`duplicate target ${triple}`);
        seen.add(triple);
    }
}
