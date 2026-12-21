import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Target } from '../config/target.ts';

/** A file the target names: an https URL with the SHA-512 of the file. */
export function getPinned(
    t: Target,
    field: 'vm_root' | 'sysroot_image',
): VmRoot | null {
    const file = t[field];

    if (!file) return null;

    const { url, sha512 } = file;

    if (!url?.startsWith('https://') || !/^[0-9a-f]{128}$/.test(sha512 ?? ''))
        throw new Error(
            `${t.triple}: ${field} needs an https url and its sha512`,
        );

    return { url, sha512 };
}
