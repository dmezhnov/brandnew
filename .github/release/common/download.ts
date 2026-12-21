import { fetchFile } from './fetch-file.ts';
import { getSources } from './get-sources.ts';
import { getWrongHash } from './get-wrong-hash.ts';
import { retry } from './retry/retry.ts';

/**
 * Downloads a file from the first of the sources that has it with the right hash, again when
 * none does and one of them failed; `pause` is that of retry.
 */
export async function download(
    url: string,
    algorithm: 'sha256' | 'sha512',
    expected: string,
    pause?: number,
    sources = getSources(url),
): Promise<ArrayBuffer> {
    const result: ArrayBuffer | string = await retry(
        async () => {
            const wrong: string[] = [];
            let failure: Error | undefined;

            for (const source of sources)
                try {
                    const data: ArrayBuffer = await fetchFile(source);
                    const why: string = getWrongHash(
                        source,
                        data,
                        algorithm,
                        expected,
                    );

                    if (!why) return data;
                    console.error(why);
                    wrong.push(why);
                } catch (e) {
                    failure = new Error(`${source}: ${String(e)}`);
                    console.error(failure.message);
                }

            if (failure) throw failure;
            return wrong.join('\n');
        },
        undefined,
        pause,
    );

    // Every source has another file: a repetition would change nothing.
    if (typeof result === 'string') throw new Error(result);
    return result;
}
