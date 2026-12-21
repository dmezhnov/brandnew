/** Writes min-<triple>.json for every outcome. */
export async function writeResults(
    dir: string,
    outcomes: Record<string, string>,
): Promise<void> {
    for (const [triple, outcome] of Object.entries(outcomes))
        await Bun.write(
            `${dir}/min-${triple}.json`,
            JSON.stringify({ triple, test: outcome }),
        );
}
