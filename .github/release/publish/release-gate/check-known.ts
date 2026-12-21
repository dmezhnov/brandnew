import type { NonBlocking } from './non-blocking.ts';

/** Throws when a non-blocking target is not among the targets. */
export function checkKnown(
    nonBlocking: NonBlocking[],
    targets: string[],
): void {
    const unknown: string[] = nonBlocking
        .map((n) => n.triple)
        .filter((t) => !targets.includes(t));

    if (unknown.length)
        throw new Error(
            `.github/release/non-blocking.toml lists targets absent from .github/release/targets.toml: ${unknown.join(', ')}`,
        );
}
