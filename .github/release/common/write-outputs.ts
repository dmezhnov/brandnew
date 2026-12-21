/**
 * Adds <name>=<value> lines to the outputs of the GitHub Actions step (GITHUB_OUTPUT);
 * prints them outside of GitHub Actions.
 */
export async function writeOutputs(lines: string[]): Promise<void> {
    const path = Bun.env.GITHUB_OUTPUT;
    const text = lines.join('\n');

    if (!path) {
        console.log(text);
        return;
    }

    const file = Bun.file(path);
    const old = (await file.exists()) ? await file.text() : '';

    await Bun.write(path, `${old}${text}\n`);
}
