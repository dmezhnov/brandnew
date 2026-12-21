import type { Cfg } from '../cfg.ts';

/** Stands in for rustcCfg: names made from the triple. */
export const fakeCfg: Cfg = async (triple) => ({
    os: `os-of-${triple}`,
    arch: `arch-of-${triple}`,
});
