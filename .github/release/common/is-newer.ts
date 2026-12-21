/** Whether version a is newer than b, compared number by number. */
export function isNewer(a: number[], b: number[]): boolean {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
        const d = (a[i] ?? 0) - (b[i] ?? 0);

        if (d) return d > 0;
    }

    return false;
}
