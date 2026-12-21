import type { Github } from './github.ts';
import type { Release } from './release.ts';

/** Does what the commands other than create do to a release; returns the error or "". */
export function useRelease(
    github: Github,
    verb: string,
    tag: string,
    args: string[],
): string {
    const found: Release[] = github.releases.filter((r) => r.tag === tag);
    const [release]: Release[] = found;

    if (!release) return 'release not found';

    if (found.length > 1 && found.some((r) => !r.draft))
        return `a draft and a release have the tag ${tag}: gh takes either`;

    if (verb === 'delete') {
        github.releases.splice(github.releases.indexOf(release), 1);
    } else if (verb === 'edit') {
        const to: string = args[args.indexOf('--tag') + 1] ?? '';

        if (github.releases.some((r) => r.tag === to && !r.draft))
            return 'HTTP 422: Validation Failed: tag_name already exists';

        release.tag = to;
        release.draft = !args.includes('--draft=false');
    } else if (verb !== 'view') {
        return `unknown command "${verb}"`;
    }

    return '';
}
