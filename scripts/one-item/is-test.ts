/** Whether #[test] is among the attributes above a line. */
export function isTest(lines: string[], item: number): boolean {
    for (let i: number = item - 1; lines[i]?.startsWith('#['); i--)
        if (lines[i] === '#[test]') return true;

    return false;
}
