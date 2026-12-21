import type { Elf } from '../elf/elf.ts';
import { getDynamicEntries } from '../elf/get-dynamic-entries.ts';
import { DT } from '../elf/dt.ts';
import { getSegments } from '../elf/get-segments.ts';
import { PT } from '../elf/pt.ts';
import { openElf } from '../elf/open-elf.ts';
import type { Segment } from '../elf/segment.ts';
import { addVersion } from './add-version.ts';
import { getNotes } from './get-notes.ts';
import { getSymbolVersions } from './get-symbol-versions.ts';
import type { Needs } from './needs.ts';

/** The libraries, symbol versions and OS notes of an ELF program. */
export function getElfNeeds(bytes: Uint8Array): Needs {
    const elf: Elf = openElf(bytes);
    const entries: [tag: number, value: number][] = getDynamicEntries(elf);
    const values: Map<number, number> = new Map(entries);
    const loaded: Segment[] = getSegments(elf).filter(
        (s) => s.type === PT.LOAD,
    );

    /** Where the byte of an address is in the file. */
    const getOffset: (address: number) => number = (
        address: number,
    ): number => {
        const s: Segment | undefined = loaded.find(
            (l) => address >= l.address && address < l.address + l.size,
        );

        if (!s) throw new Error(`address ${address} is in no segment`);
        return address - s.address + s.offset;
    };

    /** The name at a place in the table of strings. */
    const getName: (place: number) => string = (place: number): string => {
        const start: number = getOffset(values.get(DT.STRTAB) ?? 0) + place;

        return new TextDecoder().decode(
            bytes.subarray(start, bytes.indexOf(0, start)),
        );
    };

    const versions: Map<string, number[]> = new Map<string, number[]>();

    for (const name of getSymbolVersions(elf, values, getOffset, getName)) {
        const [, kind, version]: RegExpMatchArray | [] =
            name.match(/^(.+)_(\d+(?:\.\d+)*)$/) ?? [];

        if (kind && version)
            addVersion(versions, kind, version.split('.').map(Number));
    }

    for (const [name, version] of getNotes(elf, bytes))
        addVersion(versions, name, [version]);

    const libs: [tag: number, value: number][] = entries.filter(
        ([tag]) => tag === DT.NEEDED,
    );

    return { libs: libs.map(([, place]) => getName(place)), versions };
}
