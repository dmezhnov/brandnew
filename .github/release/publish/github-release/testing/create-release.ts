import type { Github } from './github.ts';

/**
 * Adds the release that `gh release create` describes. After a failed upload it has no files,
 * but stays, as a draft does with the real gh.
 */
export async function createRelease(
    github: Github,
    tag: string,
    args: string[],
    isUploaded: boolean,
): Promise<void> {
    const option: (name: string) => string = (name: string) =>
        args[args.indexOf(name) + 1] ?? '';
    const files: string[] = args
        .slice(args.indexOf('--notes-file') + 2)
        .map((f) => f.slice(f.lastIndexOf('/') + 1));

    github.releases.push({
        tag,
        draft: args.includes('--draft'),
        title: option('--title'),
        notes: await Bun.file(option('--notes-file')).text(),
        files: isUploaded ? files : [],
    });
}
