import type { VmRoot } from '../test/vm-tests/vm-root.ts';

/** The run of a family on min_iso: the disk, its version and the targets, by spaces. */
export type MinRun = { iso: VmRoot; min: string; triples: string };
