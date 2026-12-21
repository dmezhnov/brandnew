/**
 * Puts a stand-in launcher with the real one's shebang into an install directory:
 * it reports its runtime and arguments and exits with 3.
 */
export async function writeLauncher(install: string): Promise<void> {
    await Bun.write(
        `${install}/node_modules/@trunkio/launcher/trunk.js`,
        `#!/usr/bin/env node
console.log(JSON.stringify({ bun: process.versions.bun, args: process.argv.slice(2) }));
process.exit(3);
`,
    );
}
