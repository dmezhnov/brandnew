import type { Config } from './config.ts';

/** The targets and families of targets.toml. */
export async function readConfig(): Promise<Config> {
    return Bun.TOML.parse(
        await Bun.file(`${import.meta.dir}/../../targets.toml`).text(),
    ) as Config;
}
