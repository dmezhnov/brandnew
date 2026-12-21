/** The file that exists once AnyVM took the QEMU of stageOwnQemu from dir. */
export function getUsedPath(dir: string): string {
    return `${dir}/used`;
}
