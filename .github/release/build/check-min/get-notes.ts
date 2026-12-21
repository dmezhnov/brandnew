import type { Elf } from '../elf/elf.ts';
import { getSegments } from '../elf/get-segments.ts';
import { PT } from '../elf/pt.ts';
import { NT_VERSION } from './nt-version.ts';

/** The OS versions in the notes of an ELF program, by the name of the OS. */
export function getNotes(elf: Elf, bytes: Uint8Array): [string, number][] {
    const notes: [string, number][] = [];

    for (const segment of getSegments(elf)) {
        if (segment.type !== PT.NOTE) continue;

        const end: number = segment.offset + segment.size;
        let note: number = segment.offset;

        while (note + 12 <= end) {
            const nameSize: number = elf.getInt(note);
            const size: number = elf.getInt(note + 4);
            const value: number = note + 12 + Math.ceil(nameSize / 4) * 4;
            const name: string = new TextDecoder().decode(
                bytes.subarray(note + 12, note + 11 + nameSize),
            );

            if (elf.getInt(note + 8) === NT_VERSION && size >= 4)
                notes.push([name, elf.getInt(value)]);

            note = value + Math.ceil(size / 4) * 4;
        }
    }

    return notes;
}
