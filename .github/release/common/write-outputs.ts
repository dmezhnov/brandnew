/**
 * Adds <name>=<value> lines to the outputs of the GitHub Actions step (GITHUB_OUTPUT);
 * prints them outside of GitHub Actions.
 */
export async function writeOutputs(lines: string[]): Promise<void> {
    const path: string | undefined = Bun.env.GITHUB_OUTPUT;
    const text: string = lines.join('\n');

    if (!path) {
        console.log(text);
        return;
    }

    const file: Bun.BunFile = Bun.file(path);
    const old: string = (await file.exists()) ? await file.text() : '';

    await Bun.write(path, `${old}${text}\n`);
}
