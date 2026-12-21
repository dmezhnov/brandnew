export type ZipEntry = {
    name: string;
    data: Uint8Array<ArrayBuffer>;
    mode: number;
};
