import { readToml } from './read-toml.ts';

/** The triples of targets.toml. */
export async function readTargets(): Promise<string[]> {
    const { target } = (await readToml('targets.toml')) as {
        target: { triple: string }[];
    };

    return target.map((t) => t.triple);
}
