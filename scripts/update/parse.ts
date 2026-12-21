/** Parses the text of a TOML, YAML or JSON file, by its name. */
export function parse(file: string, text: string): unknown {
    if (file.endsWith('.toml')) return Bun.TOML.parse(text);
    if (/\.ya?ml$/.test(file)) return Bun.YAML.parse(text);
    if (file.endsWith('.json')) return JSON.parse(text);
    throw new Error(`${file} is neither TOML, YAML nor JSON`);
}
