/** The SDK's name of the triple's architecture. */
export function getSdkArch(triple: string): 'x64' | 'arm64' {
    const cpu: string | undefined = triple.split('-')[0];

    if (cpu === 'x86_64') return 'x64';
    else if (cpu === 'aarch64') return 'arm64';
    else throw new Error(`${triple}: no Fuchsia SDK architecture for ${cpu}`);
}
