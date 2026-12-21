/** The total length of the chunks in bytes. */
export function getSize(chunks: Uint8Array[]): number {
    return chunks.reduce((n, c) => n + c.length, 0);
}
