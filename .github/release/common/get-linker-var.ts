/** Cargo's linker variable of the triple. */
export function getLinkerVar(triple: string): string {
    return `CARGO_TARGET_${triple.toUpperCase().replaceAll('-', '_')}_LINKER`;
}
