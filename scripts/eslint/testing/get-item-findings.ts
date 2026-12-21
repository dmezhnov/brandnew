import { getMessages } from './get-messages.ts';

/** What the rules for one item per file report on a file, as "line: message". */
export async function getItemFindings(
    filePath: string,
    text: string,
): Promise<string[]> {
    return await getMessages(
        ['local/one-item', 'no-restricted-syntax'],
        filePath,
        text,
    );
}
