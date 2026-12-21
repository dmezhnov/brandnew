/** Whether the tests are to run on the oldest supported version, as the job says. */
export function isOnMin(): boolean {
    return Bun.env.BRANDNEW_TESTS_ON_MIN === 'true';
}
