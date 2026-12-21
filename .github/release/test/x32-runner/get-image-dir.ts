/** The directory of the action's runner, which holds qemu, linux and initrd.gz. */
export function getImageDir(inner: string[]): string {
    const runner: string | undefined = inner[0];

    if (!runner || !runner.endsWith('/qemu-system-x32'))
        throw new Error(
            `the inner runner is "${inner.join(' ')}", not the action's qemu-system-x32`,
        );

    return runner.slice(0, runner.lastIndexOf('/'));
}
