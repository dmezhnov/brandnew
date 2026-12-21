/** A job of a run, as the API of GitHub describes it. */
export type Job = {
    name: string;
    conclusion: string | null;
    runner_id: number | null;
    steps: unknown[];
};
