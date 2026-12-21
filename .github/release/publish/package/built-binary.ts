/** The built file of a binary: `name` or `name.exe`, exactly one of them. */
export async function builtBinary(
    binDir: string,
    name: string,
): Promise<string> {
    const found: string[] = [];

    for (const f of [name, `${name}.exe`])
        if (await Bun.file(`${binDir}/${f}`).exists()) found.push(f);

    const [file, ...others]: string[] = found;

    if (!file || others.length)
        throw new Error(
            `${binDir}: expected exactly one of ${name}, ${name}.exe, found [${found.join(', ')}]`,
        );

    return file;
}
