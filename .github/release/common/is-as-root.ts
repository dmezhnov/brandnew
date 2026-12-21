/** Whether root is to run the tests, as the job says; the tests read the same variable. */
export function isAsRoot(): boolean {
    return Bun.env.BRANDNEW_TESTS_AS_ROOT === 'true';
}
