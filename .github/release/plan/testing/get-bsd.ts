import type { Target } from '../config/target.ts';
import { getTarget } from './get-target.ts';

/** A target of the family bsd, which is tested in a VM. */
export const getBsd: (fields: Partial<Target>) => Target = (
    fields: Partial<Target>,
): Target => getTarget('bsd', { vm_arch: 'x86_64', ...fields });
