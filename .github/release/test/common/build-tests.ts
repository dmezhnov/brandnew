import { getCargoCommand } from '../../common/get-cargo-command.ts';
import { getTestExecutables } from './get-test-executables.ts';

/** Builds the tests of a target; returns the paths of the test programs. */
export function buildTests(triple: string): string[] {
    const std: string[] = (Bun.env.BUILD_STD ?? '').split(' ').filter(Boolean);
    const { cmd, env }: { cmd: string[]; env: Record<string, string> } =
        getCargoCommand(
            [
                'test',
                '--no-run',
                '--release',
                '--locked',
                ...std,
                '--message-format=json-render-diagnostics',
            ],
            { CARGO_BUILD_TARGET: triple },
        );
    const build: Bun.SyncSubprocess<'pipe', 'inherit'> = Bun.spawnSync(cmd, {
        env,
        stdout: 'pipe',
        stderr: 'inherit',
    });

    if (build.exitCode !== 0)
        throw new Error(`cargo test --no-run failed (exit ${build.exitCode})`);

    return getTestExecutables(build.stdout.toString());
}
