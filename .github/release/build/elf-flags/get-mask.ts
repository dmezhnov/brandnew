import { DF_1 } from './df-1.ts';

/** The bits of the named DF_1_* flags combined; an unknown name is an error. */
export function getMask(allowed: string[]): number {
    const bits: Record<string, number> = DF_1;
    let m: number = 0;

    for (const name of allowed) {
        const bit: number | undefined = bits[name];

        if (bit === undefined) throw new Error(`unknown DF_1 flag "${name}"`);
        m |= bit;
    }

    return m;
}
