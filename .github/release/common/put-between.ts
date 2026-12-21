/** Replaces the lines between "<mark>: begin" and "<mark>: end", comments of YAML (#) or Markdown (<!-- -->). */
export function putBetween(text: string, mark: string, lines: string): string {
    const parts: string[] = text.split(
        new RegExp(
            `(?<=(?:#|<!--) ${mark}: begin.*\\n)[^]*?(?= *(?:#|<!--) ${mark}: end(?: -->)?\\n)`,
        ),
    );

    if (parts.length !== 2)
        throw new Error(`${parts.length - 1} places "${mark}", expected one`);

    return parts.join(lines);
}
