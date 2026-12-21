import type { Target } from '../config/target.ts';

/** How many tests run at once in the guest: a positive whole number; undefined = as many as it has CPUs. */
export function getTestThreads(
    t: Target,
    n: number | undefined = t.test_threads,
): number | undefined {
    if (n !== undefined && !(Number.isInteger(n) && n > 0))
        throw new Error(
            `${t.triple}: test_threads must be a positive whole number, not ${n}`,
        );

    return n;
}
