// What a fake ELF program asks of the system.
export type FakeProgram = {
    libs?: string[];
    versions?: string[]; // of symbols
    note?: [name: string, version: number];
};
