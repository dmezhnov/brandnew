import type { Entry } from '../../plan/config/entry.ts';
import { checkLibs } from './check-libs.ts';
import { checkVersions } from './check-versions.ts';
import { getNeeds } from './get-needs.ts';
import type { Needs } from './needs.ts';

/** What the program asks of the system; more than the oldest supported version has is an error. */
export function checkProgram(
    bytes: Uint8Array,
    entry: Pick<Entry, 'os' | 'min' | 'built_for' | 'libs'>,
): string {
    const { libs, versions }: Needs = getNeeds(bytes);
    const min: string = entry.built_for || entry.min;

    checkLibs(libs, entry.libs, min);
    checkVersions(versions, entry.os, min);

    const marks: string[] = [...versions].map(
        ([name, v]) => `${name} ${v.join('.')}`,
    );

    return [...marks, ...libs].join(', ') || 'static';
}
