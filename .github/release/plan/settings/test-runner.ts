import type { Target } from '../config/target.ts';

/**
 * The target's test_runner: test/<name>/<name>.bun.ts with a name that ends in -runner, run by the
 * workflow as `bun .github/release/<test_runner> test <triple>` instead of cargo test.
 */
export async function testRunner(t: Target): Promise<string> {
    if (!t.test_runner) {
        return '';
    } else if (
        !/^test\/([a-z0-9-]+-runner)\/\1\.bun\.ts$/.test(t.test_runner) ||
        !(await Bun.file(`${import.meta.dir}/../../${t.test_runner}`).exists())
    ) {
        throw new Error(
            `${t.triple}: test_runner "${t.test_runner}" is not a test/<name>-runner/<name>-runner.bun.ts of .github/release`,
        );
    } else {
        return t.test_runner;
    }
}
