import { createRelease } from './create-release.ts';
import type { Github } from './github.ts';
import { useRelease } from './use-release.ts';

/** A gh that keeps its releases in the file FAKE_GITHUB and answers as the real one does. */
async function main(): Promise<void> {
    const state = Bun.file(Bun.env.FAKE_GITHUB ?? '');
    const github = (await state.json()) as Github;
    const [, verb = '', tag = '', ...args] = Bun.argv.slice(2);
    const failure = github.fail.indexOf(verb);
    const isFailing = failure >= 0;
    let error = isFailing ? 'HTTP 502: Bad Gateway' : '';

    if (isFailing) github.fail.splice(failure, 1);

    if (verb === 'create') await createRelease(github, tag, args, !isFailing);
    else if (!isFailing) error = useRelease(github, verb, tag, args);

    await Bun.write(state, JSON.stringify(github));
    if (error) console.error(error);
    process.exit(error ? 1 : 0);
}

if (import.meta.main) await main();
