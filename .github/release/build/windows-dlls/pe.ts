// A Windows program: its import table and what is needed to read it.
export type Pe = {
    importTable: number;
    getInt: (offset: number) => number;
    getText: (offset: number) => string;
    getOffset: (address: number) => number;
};
