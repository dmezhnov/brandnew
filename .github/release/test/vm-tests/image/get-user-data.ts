/** The cloud-init settings that let root in with the key. */
export function getUserData(publicKey: string): string {
    return [
        '#cloud-config',
        'disable_root: false',
        'ssh_authorized_keys:',
        `  - ${publicKey}`,
        '',
    ].join('\n');
}
