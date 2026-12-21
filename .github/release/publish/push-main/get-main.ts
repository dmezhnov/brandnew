import { output } from '../../common/output.ts';

/** The commit that main of origin points to; empty when origin has no main. */
export async function getMain(cwd?: string): Promise<string> {
    const found: string = await output(
        ['git', 'ls-remote', 'origin', 'refs/heads/main'],
        cwd,
    );
    const [sha = '']: string[] = found.split('\t');

    return sha.trim();
}
