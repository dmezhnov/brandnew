import { getFindings } from '../get-findings.ts';

/** The lines of the findings in a file. */
export const getLines: (path: string, text: string) => number[] = (
    path: string,
    text: string,
) => getFindings(path, text).map((f) => f.line);
