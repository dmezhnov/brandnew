import { checkKnown } from './check-known.ts';
import { getFailure } from './get-failure.ts';
import { getNotes } from './get-notes.ts';
import type { MinOutcomes } from './min-outcomes.ts';
import type { NonBlocking } from './non-blocking.ts';
import type { Result } from './result.ts';
import type { Verdict } from './verdict.ts';

/**
 * Pure decision: every target in `targets` must have a passing build and test
 * (min: also on the oldest supported version),
 * unless it is listed as non-blocking, in which case it is only left out.
 */
export function getVerdict(
    targets: string[],
    nonBlocking: NonBlocking[],
    results: Result[],
    min: MinOutcomes = {},
): Verdict {
    checkKnown(nonBlocking, targets);

    const reasons: Map<string, string> = new Map(
        nonBlocking.map((n) => [n.triple, n.reason]),
    );
    const byTriple: Map<string, Result> = new Map(
        results.map((r) => [r.triple, r]),
    );
    const publish: string[] = [];
    const skipped: string[] = [];
    const blocking: string[] = [];
    const missing: string[] = [];

    for (const t of targets) {
        const failure: string = getFailure(byTriple.get(t), min[t]);

        if (!failure) {
            publish.push(t);
        } else if (reasons.has(t)) {
            skipped.push(t);
            missing.push(`- \`${t}\`: ${failure} (${reasons.get(t)})`);
        } else {
            blocking.push(`${t}: ${failure}`);
        }
    }

    return { publish, skipped, blocking, notes: getNotes(missing) };
}
