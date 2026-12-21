import type { Family } from './config/family.ts';

/** Throws when a family names no CI job or has no title. */
export function checkJobs(families: Record<string, Family>): void {
    for (const [name, f] of Object.entries(families)) {
        if (!f.job) throw new Error(`[family.${name}] has no job`);
        if (!f.title) throw new Error(`[family.${name}] has no title`);
    }
}
