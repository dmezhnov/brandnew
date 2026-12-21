import { describe, expect, test } from 'bun:test';
import { getVerdict } from './get-verdict.ts';
import { getResults } from './testing/get-results.ts';
import { issue7 } from './testing/issue7.ts';
import { targets } from './testing/targets.ts';

describe('release gate', () => {
    test('all green: everything published, no notes', () => {
        const v = getVerdict(targets, [], getResults());

        expect(v).toEqual({
            publish: targets,
            skipped: [],
            blocking: [],
            notes: '',
        });
    });

    test('unlisted failure blocks', () => {
        const results = getResults({
            b: { build: 'failure', test: 'skipped' },
        });
        const v = getVerdict(targets, [], results);

        expect(v.blocking).toEqual(['b: build failure']);
    });

    test('missing result blocks: a target dropped from the matrix is caught', () => {
        const v = getVerdict(targets, [], getResults().slice(0, 2));

        expect(v.blocking).toEqual(['c: no result reported']);
    });

    test('listed failure is left out and named in the notes', () => {
        const results = getResults({ c: { test: 'failure' } });
        const v = getVerdict(targets, issue7, results);

        expect(v.blocking).toEqual([]);
        expect(v.publish).toEqual(['a', 'b']);
        expect(v.skipped).toEqual(['c']);
        expect(v.notes).toContain('- `c`: tests failure (issue 7)');
    });

    test('listed target that passes is published', () => {
        const v = getVerdict(targets, issue7, getResults());

        expect(v.publish).toEqual(targets);
        expect(v.notes).toBe('');
    });

    test('cancelled test counts as a failure', () => {
        const results = getResults({ a: { test: 'cancelled' } });
        const v = getVerdict(targets, [], results);

        expect(v.blocking).toEqual(['a: tests cancelled']);
    });

    test('non-blocking entry for an unknown target is rejected', () => {
        const unknown = [{ triple: 'zz', reason: 'x' }];

        expect(() => getVerdict(targets, unknown, getResults())).toThrow('zz');
    });
});
