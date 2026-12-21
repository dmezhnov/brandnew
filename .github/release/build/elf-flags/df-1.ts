export const DF_1: Record<
    | 'NOW'
    | 'GLOBAL'
    | 'GROUP'
    | 'NODELETE'
    | 'LOADFLTR'
    | 'INITFIRST'
    | 'NOOPEN'
    | 'ORIGIN'
    | 'DIRECT'
    | 'INTERPOSE'
    | 'NODEFLIB'
    | 'NODUMP'
    | 'CONFALT'
    | 'ENDFILTEE'
    | 'PIE',
    number
> = {
    NOW: 0x1,
    GLOBAL: 0x2,
    GROUP: 0x4,
    NODELETE: 0x8,
    LOADFLTR: 0x10,
    INITFIRST: 0x20,
    NOOPEN: 0x40,
    ORIGIN: 0x80,
    DIRECT: 0x100,
    INTERPOSE: 0x400,
    NODEFLIB: 0x800,
    NODUMP: 0x1000,
    CONFALT: 0x2000,
    ENDFILTEE: 0x4000,
    PIE: 0x08000000,
};
