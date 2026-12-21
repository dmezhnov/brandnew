import { describe, expect, test } from 'bun:test';
import { inTempDir } from '../../../../scripts/common/in-temp-dir.ts';
import { getVerdict } from './get-verdict.ts';
import { readMinIsoTargets } from './read-min-iso-targets.ts';
import { readMinOutcomes } from './read-min-outcomes.ts';
import type { Result } from './result.ts';
import { getResults } from './testing/get-results.ts';
import { issue7 } from './testing/issue7.ts';
import { targets } from './testing/targets.ts';
import type { Verdict } from './verdict.ts';

describe('release gate', () => {
    test('all green: everything published, no notes', () => {
        const v: Verdict = getVerdict(targets, [], getResults());

        expect(v).toEqual({
            publish: targets,
            skipped: [],
            blocking: [],
            notes: '',
        });
    });

    test('unlisted failure blocks', () => {
        const results: Result[] = getResults({
            b: { build: 'failure', test: 'skipped' },
        });
        const v: Verdict = getVerdict(targets, [], results);

        expect(v.blocking).toEqual(['b: build failure']);
    });

    test('missing result blocks: a target dropped from the plan is caught', () => {
        const v: Verdict = getVerdict(targets, [], getResults().slice(0, 2));

        expect(v.blocking).toEqual(['c: no result reported']);
    });

    test('listed failure is left out and named in the notes', () => {
        const results: Result[] = getResults({ c: { test: 'failure' } });
        const v: Verdict = getVerdict(targets, issue7, results);

        expect(v.blocking).toEqual([]);
        expect(v.publish).toEqual(['a', 'b']);
        expect(v.skipped).toEqual(['c']);
        expect(v.notes).toContain('- `c`: tests failure (issue 7)');
    });

    test('listed target that passes is published', () => {
        const v: Verdict = getVerdict(targets, issue7, getResults());

        expect(v.publish).toEqual(targets);
        expect(v.notes).toBe('');
    });

    test('cancelled test counts as a failure', () => {
        const results: Result[] = getResults({ a: { test: 'cancelled' } });
        const v: Verdict = getVerdict(targets, [], results);

        expect(v.blocking).toEqual(['a: tests cancelled']);
    });

    test('a target with a run on min_iso needs that run too', async () => {
        await inTempDir(async (dir) => {
            for (const [triple, outcome] of [
                ['a', 'success'],
                ['b', 'failure'],
            ])
                await Bun.write(
                    `${dir}/min-${triple}.json`,
                    JSON.stringify({ triple, test: outcome }),
                );

            const v: Verdict = getVerdict(
                targets,
                [],
                getResults(),
                await readMinOutcomes(dir, targets),
            );

            expect(v.publish).toEqual(['a']);
            expect(v.blocking).toEqual([
                'b: tests on the oldest supported version: failure',
                'c: tests on the oldest supported version: not reported',
            ]);
        });
    });

    test('the Windows targets on x86 have a run on min_iso', async () => {
        expect((await readMinIsoTargets()).sort()).toEqual(
            ['i686', 'x86_64'].flatMap((arch) =>
                ['gnu', 'gnullvm', 'msvc'].map(
                    (env) => `${arch}-pc-windows-${env}`,
                ),
            ),
        );
    });

    test('non-blocking entry for an unknown target is rejected', () => {
        const unknown: { triple: string; reason: string }[] = [
            { triple: 'zz', reason: 'x' },
        ];

        expect(() => getVerdict(targets, unknown, getResults())).toThrow('zz');
    });
});
