import { getLeaves } from './get-leaves.ts';
import { getPlaces } from './get-places.ts';
import { parse } from './parse.ts';
import type { Update } from './update.ts';

/**
 * Changes the version in a file that Renovate reads by its structure. Each place with the old
 * version is tried: exactly one value of the parsed file must change, and if several places
 * qualify, the one that belongs to the name of the dependency is meant.
 */
export function replaceValue(text: string, update: Update): string {
    const { packageFile, depName, depType = '' }: Update = update;
    const { currentValue = '', newValue = '' }: Update = update;
    const before: Map<string, string> = getLeaves(parse(packageFile, text));
    const found: { changed: string; isNamed: boolean; isTyped: boolean }[] =
        getPlaces(text, currentValue).flatMap((at) => {
            const end: number = at + currentValue.length;
            const changed: string =
                text.slice(0, at) + newValue + text.slice(end);
            const after: Map<string, string> = getLeaves(
                parse(packageFile, changed),
            );
            const [leaf, ...others]: [string, string][] = [...before].filter(
                ([path, value]) => after.get(path) !== value,
            );

            if (!leaf || others.length || after.size !== before.size) return [];

            const path = JSON.parse(leaf[0]) as string[];
            const isNamed: boolean =
                path.includes(depName) || leaf[1].startsWith(`${depName}@`);

            return [{ changed, isNamed, isTyped: path.includes(depType) }];
        });
    const named: { changed: string; isNamed: boolean; isTyped: boolean }[] =
        found.filter((place) => place.isNamed);
    const typed: { changed: string; isNamed: boolean; isTyped: boolean }[] =
        named.filter((place) => place.isTyped);
    const [place, ...others]: {
        changed: string;
        isNamed: boolean;
        isTyped: boolean;
    }[] = [typed, named, found].find((places) => places.length) ?? [];

    if (!place || others.length)
        throw new Error(
            `${packageFile}: ${found.length} places for ${depName} ${currentValue}`,
        );

    return place.changed;
}
