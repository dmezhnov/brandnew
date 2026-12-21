import { isNewer } from '../../common/is-newer.ts';
import { VERSION_KINDS } from './version-kinds.ts';

/** Keeps the version when it is of a known kind and the newest of that kind so far. */
export function addVersion(
    versions: Map<string, number[]>,
    kind: string,
    version: number[],
): void {
    if (!Object.hasOwn(VERSION_KINDS, kind)) return;

    const newest: number[] | undefined = versions.get(kind);

    if (!newest || isNewer(version, newest)) versions.set(kind, version);
}
