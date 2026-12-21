import type { Family } from '../config/family.ts';

/** The libraries that are a part of the family's system; a family without the list is an error. */
export function getLibs(name: string, family: Family): string[] {
    if (!family.libs)
        throw new Error(
            `family "${name}": has no libs, the libraries that are a part of its system`,
        );

    return family.libs;
}
