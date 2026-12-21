import { getCargoCommand } from './get-cargo-command.ts';
import { inheritRun } from './inherit-run.ts';

/** Runs the command of getCargoCommand with the terminal attached; returns its exit code. */
export function runCargo(
    args: string[],
    vars: Record<string, string> = {},
): number {
    const { cmd, env }: { cmd: string[]; env: Record<string, string> } =
        getCargoCommand(args, vars);

    return inheritRun(cmd, env);
}
