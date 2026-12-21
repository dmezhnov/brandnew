/** The root directory with the oldest supported glibc. */
export function getOldRoot(): string {
    return `${Bun.env.RUNNER_TEMP ?? '/tmp'}/old-glibc`;
}
