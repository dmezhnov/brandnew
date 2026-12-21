/** Where the version stands in the text by itself, not as a part of a longer one. */
export function getPlaces(text: string, version: string): number[] {
    const places: number[] = [];
    let at: number = version ? text.indexOf(version) : -1;

    while (at >= 0) {
        const before: string = text[at - 1] ?? '';
        const after: string = text[at + version.length] ?? '';

        if (!/[\w.]/.test(before) && !/[\w.+-]/.test(after)) places.push(at);
        at = text.indexOf(version, at + 1);
    }

    return places;
}
