/** The id of the job that tests the targets of a family again in a VM with min_iso. */
export function getMinJobId(family: string): string {
    return `${family}-min`;
}
