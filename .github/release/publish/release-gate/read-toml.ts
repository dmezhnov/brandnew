/** A TOML file of .github/release. */
export async function readToml(file: string): Promise<object> {
    return Bun.TOML.parse(
        await Bun.file(`${import.meta.dir}/../../${file}`).text(),
    );
}
