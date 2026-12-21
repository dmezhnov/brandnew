import { isNewer } from '../../common/is-newer.ts';
import { getReleaseNumbers } from '../../plan/settings/get-release-numbers.ts';
import { VERSION_KINDS } from './version-kinds.ts';

/**
 * Throws when a program is for an OS version newer than min, or when it does not tell its
 * version although the OS has such marks. A min that is no version ("max", "static",
 * "Server 2016") has nothing to compare.
 */
export function checkVersions(
    versions: Map<string, number[]>,
    os: string,
    min: string,
): void {
    const oldest = getReleaseNumbers(min.replace(/^glibc /, ''));
    const kinds = Object.entries(VERSION_KINDS).filter(([, k]) => k.os === os);

    if (!oldest || !kinds.length) return;

    const found = kinds.flatMap(([name, { getRelease }]) => {
        const version = versions.get(name);

        return version ? [{ name, version, release: getRelease(version) }] : [];
    });

    if (!found.length)
        throw new Error(
            `does not tell its OS version: no ${kinds.map(([name]) => name).join(' or ')}`,
        );

    for (const { name, version, release } of found)
        if (isNewer(release, oldest))
            throw new Error(
                `needs ${name} ${version.join('.')}, newer than ${min}`,
            );
}
