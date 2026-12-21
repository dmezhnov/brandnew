/** The values of a parsed file that hold no others, each with its path as a JSON list. */
export function getLeaves(
    value: unknown,
    path: string[] = [],
): Map<string, string> {
    if (typeof value !== 'object' || value === null)
        return new Map([[JSON.stringify(path), String(value)]]);

    return new Map(
        Object.entries(value).flatMap(([key, inner]) => [
            ...getLeaves(inner, [...path, key]),
        ]),
    );
}
