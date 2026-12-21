// An ELF file read in its own word size and byte order.
export type Elf = {
    is64: boolean;
    getHalf: (offset: number) => number;
    getInt: (offset: number) => number;
    getWord: (offset: number) => number;
    setWord: (offset: number, value: number) => void;
};
