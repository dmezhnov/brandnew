/** The smallest macOS program for a version, with the load command new or old linkers write. */
export function getFakeMacho(
    [major, minor]: [number, number],
    lib: string,
    isOld: boolean,
): Uint8Array {
    const bytes: Uint8Array<ArrayBuffer> = new Uint8Array(0x100);
    const v: DataView<ArrayBuffer> = new DataView(bytes.buffer);
    const size: number = isOld ? 16 : 24;

    v.setUint32(0, 0xfeedfacf, true);
    v.setUint32(16, 2, true);
    v.setUint32(32, isOld ? 0x24 : 0x32, true);
    v.setUint32(36, size, true);
    v.setUint32(isOld ? 40 : 44, (major << 16) | (minor << 8), true);
    v.setUint32(32 + size, 0xc, true);
    v.setUint32(36 + size, 0x60, true);
    v.setUint32(40 + size, 24, true);
    bytes.set(new TextEncoder().encode(lib), 56 + size);
    return bytes;
}
