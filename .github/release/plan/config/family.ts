// dt_flags_1: the DF_1_* flags the oldest loader of the family accepts; the others
// are cleared after linking (.github/release/build/elf-flags/elf-flags.bun.ts).
// old_image_required: every target of the family names its old_image, on which the
// tests run a second time (.github/release/test/android-sysimg/android-sysimg.bun.ts).
export type Family = {
    runner: string;
    job: string;
    dt_flags_1?: string[];
    old_image_required?: boolean;
    paused?: boolean; // its jobs do not run; the release gate blocks meanwhile
    vm?: { os: string; release: string; cpus?: number }; // guest OS that tests the family (AnyVM)
};
