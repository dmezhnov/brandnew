/** The tags of the dynamic section. */
export const DT: {
    NULL: number;
    NEEDED: number;
    STRTAB: number;
    VERNEED: number;
    VERNEEDNUM: number;
} = {
    NULL: 0,
    NEEDED: 1,
    STRTAB: 5,
    VERNEED: 0x6ffffffe,
    VERNEEDNUM: 0x6fffffff,
};
