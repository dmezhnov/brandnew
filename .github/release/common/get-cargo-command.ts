import { getLinkerVar } from './get-linker-var.ts';

/**
 * A cargo command such as `build` for CARGO_BUILD_TARGET and its environment; with
 * BRANDNEW_ZIG_TARGET set (triple, for gnu with .<glibc>) through cargo-zigbuild. That one
 * leaves a linker alone that is named already, such as the one of the CI action, so its
 * variable goes.
 */
export function getCargoCommand(
    args: string[],
    vars: Record<string, string> = {},
): { cmd: string[]; env: Record<string, string> } {
    const zig: string | undefined = Bun.env.BRANDNEW_ZIG_TARGET;
    const env: Record<string, string> = {
        ...(Bun.env as Record<string, string>),
        ...vars,
    };

    if (!zig) return { cmd: ['cargo', ...args], env };

    const linker: string = getLinkerVar(zig.replace(/\..*/, ''));

    return {
        cmd: ['cargo-zigbuild', ...args, '--target', zig],
        env: Object.fromEntries(
            Object.entries(env).filter(([k]) => k !== linker),
        ),
    };
}
