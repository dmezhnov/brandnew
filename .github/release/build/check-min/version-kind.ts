// A mark in a program that tells the oldest OS version it is for.
export type VersionKind = {
    os: string; // target_os of rustc
    getRelease: (version: number[]) => number[]; // the oldest release of that OS that has it
};
