/**
 * The command that runs a program as a user with root as its /; only root may start it. The
 * program has its own /proc: Rust reads the path of the running program there.
 */
export function getCommand(
    root: string,
    uid: string,
    gid: string,
    program: string[],
): string[] {
    return [
        'unshare',
        '--mount',
        `--root=${root}`,
        '--wd=/t',
        '--mount-proc',
        `--setgid=${gid}`,
        `--setuid=${uid}`,
        '--',
        ...program,
    ];
}
