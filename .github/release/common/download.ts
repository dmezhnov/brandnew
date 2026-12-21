import { retry } from './retry/retry.ts';

/**
 * Downloads a file, again when that fails, and checks its hash; `pause` is that of retry.
 */
export async function download(
    url: string,
    algorithm: 'sha256' | 'sha512',
    expected: string,
    pause?: number,
): Promise<ArrayBuffer> {
    const data: ArrayBuffer = await retry(
        async () => {
            const r: Response = await fetch(url);

            if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
            return await r.arrayBuffer();
        },
        undefined,
        pause,
    );
    const got: string = new Bun.CryptoHasher(algorithm)
        .update(data)
        .digest('hex');

    if (got !== expected)
        throw new Error(`${url}: ${algorithm} ${got}, expected ${expected}`);

    return data;
}
