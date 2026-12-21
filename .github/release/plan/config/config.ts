import type { VmRoot } from '../../test/vm-tests/vm-root.ts';
import type { Family } from './family.ts';
import type { Target } from './target.ts';

export type Config = {
    target: Target[];
    family: Record<string, Family>;
    qemu?: Record<string, VmRoot>; // by architecture of the guest; absent = AnyVM's
};
