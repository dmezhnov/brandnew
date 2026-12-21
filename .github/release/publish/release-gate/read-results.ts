import type { Result } from './result.ts';

/** The reports of the CI jobs: every result-<triple>.json in dir. */
export async function readResults(dir: string): Promise<Result[]> {
    const results: Result[] = [];

    for await (const f of new Bun.Glob('result-*.json').scan(dir))
        results.push((await Bun.file(`${dir}/${f}`).json()) as Result);

    return results;
}
