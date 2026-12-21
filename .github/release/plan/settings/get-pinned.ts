import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Target } from '../config/target.ts';
import { checkPinned } from './check-pinned.ts';

/** The file that the target names in the field, if it does. */
export function getPinned(
    t: Target,
    field: 'vm_root' | 'sysroot_image',
): VmRoot | null {
    const file: VmRoot | undefined = t[field];

    return file ? checkPinned(t.triple, field, file) : null;
}
