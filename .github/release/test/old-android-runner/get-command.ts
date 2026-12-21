import { MAX_PATH } from './max-path.ts';

/**
 * The command that runs <exe> (already copied to its short path) on the old Android. Root
 * needs no user namespace, and in one it would lose its rights to the files of others.
 */
export function getCommand(
    inner: string[],
    exe: string,
    args: string[],
    asRoot = false,
): string[] {
    if (exe.length > MAX_PATH)
        throw new Error(
            `${exe} is ${exe.length} bytes; the Android 5 loader needs <= ${MAX_PATH}`,
        );

    return [
        'unshare',
        ...(asRoot ? [] : ['--user', '--map-current-user']),
        '--pid',
        '--fork',
        '--kill-child',
        '--',
        ...inner,
        exe,
        ...args,
    ];
}
