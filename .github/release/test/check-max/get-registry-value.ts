import { output } from '../../common/output.ts';

/** A text value of the registry key that describes this Windows. */
export async function getRegistryValue(name: string): Promise<string> {
    const text: string = await output([
        'reg',
        'query',
        'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion',
        '/v',
        name,
    ]);
    const value: string | undefined = text.match(/REG_SZ\s+(.+)/)?.[1]?.trim();

    if (!value) throw new Error(`no ${name} in "${text.trim()}"`);
    return value;
}
