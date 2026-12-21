/**
 * The end of central directory record: the number of entries, and the size and offset of
 * the directory.
 */
export function getZipEnd(
    count: number,
    size: number,
    offset: number,
): Uint8Array<ArrayBuffer> {
    const h: DataView<ArrayBuffer> = new DataView(new ArrayBuffer(22));

    h.setUint32(0, 0x06054b50, true);
    h.setUint16(8, count, true);
    h.setUint16(10, count, true);
    h.setUint32(12, size, true);
    h.setUint32(16, offset, true);
    return new Uint8Array(h.buffer);
}
