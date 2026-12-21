// A program header of an ELF file: where a part of the program is in the file and in memory.
export type Segment = {
    type: number;
    offset: number;
    address: number;
    size: number; // in the file
};
