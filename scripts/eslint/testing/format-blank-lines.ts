import { expect } from 'bun:test';
import { getEslint } from './get-eslint.ts';

/** The text as the ESLint rule for blank lines fixes it; expects no findings to remain. */
export async function formatBlankLines(text: string): Promise<string> {
    const eslint = getEslint(['@stylistic/padding-line-between-statements']);
    const [result] = await eslint.lintText(text, { filePath: 'scripts/a.ts' });

    expect(result?.messages).toEqual([]);
    return result?.output ?? text;
}
