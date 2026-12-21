import { DT } from '../elf/dt.ts';
import type { Elf } from '../elf/elf.ts';

/** The versions of library symbols a program needs, such as GLIBC_2.17. */
export function getSymbolVersions(
    elf: Elf,
    dynamic: Map<number, number>,
    getOffset: (address: number) => number,
    getName: (place: number) => string,
): string[] {
    const address: number | undefined = dynamic.get(DT.VERNEED);
    const names: string[] = [];

    if (address === undefined) return names;

    let library: number = getOffset(address);

    for (let i: number = dynamic.get(DT.VERNEEDNUM) ?? 0; i > 0; i--) {
        let version: number = library + elf.getInt(library + 8);

        for (let k: number = elf.getHalf(library + 2); k > 0; k--) {
            names.push(getName(elf.getInt(version + 8)));
            version += elf.getInt(version + 12);
        }

        library += elf.getInt(library + 12);
    }

    return names;
}
