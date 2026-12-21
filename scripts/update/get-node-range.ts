import { run } from '../common/run.ts';

/** The versions of Node.js that the installed Renovate accepts. */
export async function getNodeRange(): Promise<string> {
    const dir: string = await run(Bun.$`mise where npm:renovate`, 'mise where');
    const file: Bun.BunFile = Bun.file(
        `${dir}/node_modules/renovate/package.json`,
    );
    const { engines } = (await file.json()) as { engines: { node: string } };

    return engines.node;
}
