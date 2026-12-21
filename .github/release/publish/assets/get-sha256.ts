/** The SHA-256 of a file in hexadecimal. */
export async function getSha256(path: string): Promise<string> {
    return new Bun.CryptoHasher('sha256')
        .update(await Bun.file(path).arrayBuffer())
        .digest('hex');
}
