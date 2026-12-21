/** How a command ended; isStuck: it was stopped, for it did not print the mark in time. */
export type Teed = { code: number; out: string; isStuck?: true };
