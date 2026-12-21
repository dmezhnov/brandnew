/** Runs a script of the folder; returns its exit code, or null when it was killed. */
export type Run = (script: string, ...args: string[]) => number | null;
