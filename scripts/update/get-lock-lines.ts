import { getLocked } from './get-locked.ts';

/** A line for every package whose versions differ between two texts of a lock file. */
export function getLockLines(file: string, old: string, now: string): string[] {
    const [before, after]: [Map<string, string[]>, Map<string, string[]>] = [
        getLocked(file, old),
        getLocked(file, now),
    ];
    const names: string[] = [
        ...new Set([...before.keys(), ...after.keys()]),
    ].sort();

    return names.flatMap((name) => {
        const [from, to]: [string, string] = [
            before.get(name)?.join(', ') ?? 'none',
            after.get(name)?.join(', ') ?? 'none',
        ];

        return from === to ? [] : [`${file}: ${name} ${from} -> ${to}`];
    });
}
