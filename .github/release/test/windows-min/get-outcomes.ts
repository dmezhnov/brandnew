import { MARK } from './mark.ts';

/**
 * The outcome of every target in counts (its number of test programs) by the log of the
 * guest: success only when all of them passed on the Windows named min.
 */
export function getOutcomes(
    log: string,
    counts: Record<string, number>,
    min: string,
): Record<string, string> {
    const lines: string[] = log.split(/\r?\n/);
    const isMin: boolean = lines.some((line) =>
        line.startsWith(`${MARK} system Windows ${min} `),
    );

    return Object.fromEntries(
        Object.entries(counts).map(([triple, count]) => [
            triple,
            isMin && lines.includes(`${MARK} ${triple} passed ${count}`)
                ? 'success'
                : 'failure',
        ]),
    );
}
