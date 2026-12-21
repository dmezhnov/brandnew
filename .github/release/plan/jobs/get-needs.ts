/** The lines of a list "needs" of publish.yml. */
export function getNeeds(jobs: string[]): string {
    return jobs.map((job) => `            - ${job}\n`).join('');
}
