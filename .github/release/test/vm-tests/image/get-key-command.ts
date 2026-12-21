/**
 * The command with an SSH agent of its own that holds the key: AnyVM names a key to ssh only
 * for the images it downloads itself.
 */
export function getKeyCommand(key: string, cmd: string[]): string[] {
    return [
        'ssh-agent',
        'sh',
        '-c',
        'ssh-add -q "$0" && exec "$@"',
        key,
        ...cmd,
    ];
}
