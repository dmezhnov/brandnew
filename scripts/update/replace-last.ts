/** Replaces the last occurrence; a missing one is an error. */
export function replaceLast(text: string, old: string, now: string): string {
    const at: number = text.lastIndexOf(old);

    if (at < 0) throw new Error(`no ${old} in ${text}`);
    return text.slice(0, at) + now + text.slice(at + old.length);
}
