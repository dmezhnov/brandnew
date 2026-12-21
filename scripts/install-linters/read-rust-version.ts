/** The version of [tools.rust] in the mise.toml of the repository. */
export async function readRustVersion(root: string): Promise<string> {
    const config = Bun.TOML.parse(
        await Bun.file(`${root}/mise.toml`).text(),
    ) as { tools?: { rust?: { version?: string } } };
    const version: string | undefined = config.tools?.rust?.version;

    if (!version) throw new Error('mise.toml has no [tools.rust] version');
    return version;
}
