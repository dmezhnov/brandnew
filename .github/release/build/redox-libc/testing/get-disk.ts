/** A disk with a GPT of 128-byte entries at sector 2. */
export function getDisk(parts: [string, number, number][]): ArrayBuffer {
    const b: ArrayBuffer = new ArrayBuffer(8192);
    const d: DataView<ArrayBuffer> = new DataView(b);

    new Uint8Array(b).set(new TextEncoder().encode('EFI PART'), 512);
    d.setBigUint64(512 + 72, 2n, true);
    d.setUint32(512 + 80, 128, true);
    d.setUint32(512 + 84, 128, true);
    parts.forEach(([name, first, last], i) => {
        const at: number = 1024 + i * 128;

        d.setBigUint64(at + 32, BigInt(first), true);
        d.setBigUint64(at + 40, BigInt(last), true);
        [...name].forEach((c, j) => {
            d.setUint16(at + 56 + j * 2, c.charCodeAt(0), true);
        });
    });
    return b;
}
