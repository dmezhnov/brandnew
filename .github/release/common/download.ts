/** Downloads a file and checks its hash. */
export async function download(
    url: string,
    algorithm: 'sha256' | 'sha512',
    expected: string,
): Promise<ArrayBuffer> {
    const r = await fetch(url);

    if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);

    const data = await r.arrayBuffer();
    const got = new Bun.CryptoHasher(algorithm).update(data).digest('hex');

    if (got !== expected)
        throw new Error(`${url}: ${algorithm} ${got}, expected ${expected}`);

    return data;
}
