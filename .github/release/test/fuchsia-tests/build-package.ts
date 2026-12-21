import { output } from '../../common/output.ts';

/** Builds the package of a manifest into the directory to. */
export async function buildPackage(
    ffx: string[],
    manifest: string,
    to: string,
): Promise<void> {
    const version = JSON.parse(
        await output([...ffx, '--machine', 'json', 'version']),
    ) as { tool_version: { api_level: number } };

    await output([
        ...ffx,
        'package',
        'build',
        manifest,
        '-o',
        to,
        '--api-level',
        String(version.tool_version.api_level),
    ]);
}
