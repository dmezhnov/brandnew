import { getRunnerVar } from './get-runner-var.ts';
import { runCargo } from './run-cargo.ts';

/**
 * `cargo test --release --locked` with `<bun> <script> exec` as the target's runner. It
 * wraps the runner taiki-e/setup-cross-toolchain-action set: the exec mode gets that
 * inner runner and the directory of new and brandnew from the environment.
 */
export function cargoTestThrough(triple: string, script: string): number {
    const v: string = getRunnerVar(triple);

    return runCargo(['test', '--release', '--locked'], {
        BRANDNEW_INNER_RUNNER: Bun.env[v] ?? '',
        BRANDNEW_BIN_DIR: `${process.cwd()}/target/${triple}/release`,
        [v]: `${process.execPath} ${script} exec`,
    });
}
