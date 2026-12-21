import { getTestExecutables } from './get-test-executables.ts';

/** Builds the tests of a target; returns the paths of the test programs. */
export function buildTests(triple: string): string[] {
    const std: string[] = (Bun.env.BUILD_STD ?? '').split(' ').filter(Boolean);
    const build: Bun.SyncSubprocess<'pipe', 'inherit'> = Bun.spawnSync(
        [
            'cargo',
            'test',
            '--no-run',
            '--release',
            '--locked',
            ...std,
            '--target',
            triple,
            '--message-format=json-render-diagnostics',
        ],
        { stdout: 'pipe', stderr: 'inherit' },
    );

    if (build.exitCode !== 0)
        throw new Error(`cargo test --no-run failed (exit ${build.exitCode})`);

    return getTestExecutables(build.stdout.toString());
}
