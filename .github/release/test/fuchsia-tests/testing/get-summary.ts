/** A run_summary.json of one suite with these outcomes of its cases. */
export function getSummary(outcome: string, ...outcomes: string[]): string {
    const cases: { outcome: string }[] = outcomes.map((o) => ({ outcome: o }));

    return JSON.stringify({ data: { suites: [{ outcome, cases }] } });
}
