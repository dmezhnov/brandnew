/**
 * Whether run_summary.json of `ffx test run --output-directory` says that every suite
 * and every case passed, and that there was one.
 */
export function isPassed(summary: string): boolean {
    const { data } = JSON.parse(summary) as {
        data?: {
            suites?: { outcome: string; cases: { outcome: string }[] }[];
        };
    };
    const suites: { outcome: string; cases: { outcome: string }[] }[] =
        data?.suites ?? [];

    return (
        suites.length > 0 &&
        suites.every(
            (s) =>
                s.outcome === 'PASSED' &&
                s.cases.length > 0 &&
                s.cases.every((c) => c.outcome === 'PASSED'),
        )
    );
}
