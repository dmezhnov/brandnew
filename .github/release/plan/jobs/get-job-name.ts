/**
 * The name of a target's job on GitHub: the triple without the vendor that says nothing.
 * The graph of a run cuts names off after about 23 characters, and the end tells targets apart.
 */
export function getJobName(triple: string): string {
    return triple.replace(/-(unknown|pc)-/, '-');
}
