import type { ReportFile } from './report-file.ts';

/** The part of a report of Renovate that names the dependencies, by manager and file. */
export type Report = {
    repositories: Record<
        string,
        { packageFiles?: Record<string, ReportFile[]> }
    >;
};
