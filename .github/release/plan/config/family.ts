import type { VmRoot } from '../../test/vm-tests/vm-root.ts';

// dt_flags_1: the DF_1_* flags the oldest loader of the family accepts; the others
// are cleared after linking (.github/release/build/elf-flags/elf-flags.bun.ts).
// libs: globs of the libraries that are a part of the system; a program that needs
// another one is an error (.github/release/build/check-min/check-min.bun.ts).
// old_image_required: every target of the family names its old_image, on which the
// tests run a second time (.github/release/test/android-sysimg/android-sysimg.bun.ts).
export type Family = {
    title: string; // the name of the system in the graph of a run
    runner: string;
    job: string;
    min?: string; // of the targets that name none
    min_iso?: VmRoot; // installation disk of min, for a VM that all its targets share
    min_test_threads?: number; // how many tests run at once in the VM with the release min
    libs?: string[];
    dt_flags_1?: string[];
    old_image_required?: boolean;
    paused?: boolean; // its jobs do not run; the release gate blocks meanwhile
    vm?: { os: string; release: string; cpus?: number }; // guest OS that tests the family (AnyVM)
};
