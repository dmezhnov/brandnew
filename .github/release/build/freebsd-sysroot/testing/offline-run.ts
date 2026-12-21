/** What the script did where aria2c fails. */
export interface OfflineRun {
    code: number;
    text: string; // standard output and error
    outputs: string; // of the GitHub Actions step
}
