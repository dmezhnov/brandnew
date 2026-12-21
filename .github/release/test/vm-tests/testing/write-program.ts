/** Writes a shell script with this body. */
export async function writeProgram(path: string, body: string): Promise<void> {
    await Bun.write(path, `#!/bin/sh\n${body}\n`);
    await Bun.$`chmod +x ${path}`;
}
