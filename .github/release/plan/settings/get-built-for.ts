import { isNewer } from '../../common/is-newer.ts';
import type { Target } from '../config/target.ts';
import { getReleaseNumbers } from './get-release-numbers.ts';

/**
 * The oldest macOS the program is built for, older than the oldest one the tests run on;
 * "" for the targets of other systems.
 */
export function getBuiltFor(t: Target, min: string): string {
    const isMacos: boolean = t.triple.endsWith('-apple-darwin');

    if (!t.built_for && !isMacos) return '';

    if (!t.built_for || !isMacos)
        throw new Error(
            `${t.triple}: built_for is for the macOS targets, which all need it`,
        );

    const release: number[] | null = getReleaseNumbers(t.built_for);
    const oldest: number[] | null = getReleaseNumbers(min);

    if (!release || !oldest || isNewer(release, oldest))
        throw new Error(
            `${t.triple}: built_for "${t.built_for}" is not a release up to min "${min}"`,
        );

    return t.built_for;
}
