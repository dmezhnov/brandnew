/** Cargo's runner variable of the triple. */
export function getRunnerVar(triple: string): string {
    return `CARGO_TARGET_${triple.toUpperCase().replaceAll('-', '_')}_RUNNER`;
}
