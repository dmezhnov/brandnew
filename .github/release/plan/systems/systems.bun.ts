// Writes the table of the supported systems of targets.toml into README.md.
// Usage: mise run readme-systems

import type { Config } from '../config/config.ts';
import { readConfig } from '../config/read-config.ts';
import { putSystems } from './put-systems.ts';
import { README_PATH } from './readme-path.ts';

/** Rewrites the generated part of README.md. */
async function main(): Promise<void> {
    const { target, family }: Config = await readConfig();
    const readme: string = await Bun.file(README_PATH).text();

    await Bun.write(README_PATH, putSystems(readme, target, family));
}

if (import.meta.main) await main();
