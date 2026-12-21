/** The id of the job that tests the targets of a family again on their oldest version. */
export function getMinJobId(family: string): string {
    return `${family}-min`;
}
