import type { VmRoot } from '../../test/vm-tests/vm-root.ts';

/** A file that a field of the target names: an https URL with the SHA-512 of the file. */
export function checkPinned(
    triple: string,
    field: string,
    { url, sha512 }: VmRoot,
): VmRoot {
    if (!url?.startsWith('https://') || !/^[0-9a-f]{128}$/.test(sha512 ?? ''))
        throw new Error(
            `${triple}: ${field} needs an https url and its sha512`,
        );

    return { url, sha512 };
}
