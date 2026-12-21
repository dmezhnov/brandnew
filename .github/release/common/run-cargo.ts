import { getLinkerVar } from './get-linker-var.ts';
import { inheritRun } from './inherit-run.ts';

/**
 * Runs a cargo command such as `build` for CARGO_BUILD_TARGET; with BRANDNEW_ZIG_TARGET
 * set (triple, for gnu with .<glibc>) through cargo-zigbuild. That one leaves a linker
 * alone that is named already, such as the one of the CI action, so its variable goes.
 */
export function runCargo(
    args: string[],
    vars: Record<string, string> = {},
): number {
    const zig: string | undefined = Bun.env.BRANDNEW_ZIG_TARGET;
    const env: { [x: string]: string } = {
        ...(Bun.env as Record<string, string>),
        ...vars,
    };

    if (!zig) return inheritRun(['cargo', ...args], env);

    const linker: string = getLinkerVar(zig.replace(/\..*/, ''));

    return inheritRun(
        ['cargo-zigbuild', ...args, '--target', zig],
        Object.fromEntries(Object.entries(env).filter(([k]) => k !== linker)),
    );
}
