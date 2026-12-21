/** The smallest Windows program whose import table names the DLLs. */
export function getFakePe(is64: boolean, dlls: string[]): Uint8Array {
    const bytes: Uint8Array<ArrayBuffer> = new Uint8Array(0x1000);
    const v: DataView<ArrayBuffer> = new DataView(bytes.buffer);
    const [optional, size]: [number, number] = [0x58, is64 ? 240 : 224];
    const section: number = optional + size;
    let name: number = 0x800;

    v.setUint16(0, 0x5a4d, true);
    v.setUint32(0x3c, 0x40, true);
    v.setUint32(0x40, 0x4550, true);
    v.setUint16(0x46, 1, true);
    v.setUint16(0x54, size, true);
    v.setUint16(optional, is64 ? 0x20b : 0x10b, true);
    v.setUint32(optional + (is64 ? 120 : 104), 0x5000, true);
    v.setUint32(section + 12, 0x5000, true);
    v.setUint32(section + 16, 0xc00, true);
    v.setUint32(section + 20, 0x400, true);

    for (const [i, dll] of dlls.entries()) {
        v.setUint32(0x400 + i * 20 + 12, name - 0x400 + 0x5000, true);
        bytes.set(new TextEncoder().encode(dll), name);
        name += dll.length + 1;
    }

    return bytes;
}
