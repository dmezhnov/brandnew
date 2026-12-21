import type { VmRoot } from '../vm-root.ts';

/** How a guest of the release from becomes the one asked for: by sets (.tar.xz) of the OS. */
export type Downgrade = {
    from: string;
    sets: VmRoot[]; // unpacked in this order
};
