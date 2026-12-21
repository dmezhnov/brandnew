import { inTempDir } from '../common/in-temp-dir.ts';
import { run } from '../common/run.ts';
import { readReport } from './read-report.ts';
import type { Report } from './report.ts';
import type { Update } from './update.ts';

/**
 * Asks Renovate, with .github/renovate.json, what it would update in the files of the
 * directory. A warning in its log is an error.
 */
export async function findUpdates(
    dir: string,
    only?: string,
): Promise<Update[]> {
    const token: string =
        Bun.env.GITHUB_COM_TOKEN ??
        (await run(Bun.$`gh auth token`, 'gh auth token'));

    return inTempDir(async (temp) => {
        const path: string = `${temp}/report.json`;
        const env: Record<string, string | undefined> = {
            ...Bun.env,
            GITHUB_COM_TOKEN: token,
            LOG_LEVEL: 'warn',
            RENOVATE_REPORT_TYPE: 'file',
            RENOVATE_REPORT_PATH: path,
        };
        const warnings: string = await run(
            Bun.$`renovate --platform=local --dry-run=lookup`.cwd(dir).env(env),
            'renovate',
        );

        if (warnings) throw new Error(`Renovate warns:\n${warnings}`);
        return readReport((await Bun.file(path).json()) as Report, only);
    });
}
