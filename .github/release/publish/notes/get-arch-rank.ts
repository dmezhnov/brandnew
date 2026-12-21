import { FIRST_ARCHS } from './first-archs.ts';

/** The place of an architecture among the rows of a table; those of equal rank go by name. */
export function getArchRank(name: string): number {
    const at: number = FIRST_ARCHS.indexOf(name.split(' ')[0] ?? '');

    return at < 0 ? FIRST_ARCHS.length : at;
}
