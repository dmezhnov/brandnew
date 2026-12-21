export type PackedEntry = {
    name: Uint8Array<ArrayBuffer>;
    body: Uint8Array<ArrayBuffer>;
    size: number; // before compression
    crc: number;
    method: number; // 0 = stored, 8 = deflate
    attributes: number;
};
