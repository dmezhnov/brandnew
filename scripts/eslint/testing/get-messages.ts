import type { ESLint } from 'eslint';
import { getEslint } from './get-eslint.ts';

/** What these ESLint rules report on a file, as "line: message". */
export async function getMessages(
    ids: string[],
    filePath: string,
    text: string,
): Promise<string[]> {
    const results: ESLint.LintResult[] = await getEslint(ids).lintText(text, {
        filePath,
    });

    return results.flatMap(({ messages }) =>
        messages.map(({ line, message }) => `${line}: ${message}`),
    );
}
