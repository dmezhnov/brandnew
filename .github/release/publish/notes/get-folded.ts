/** Tables of systems in a block that GitHub shows folded, under their names; "" without any. */
export function getFolded(systems: { name: string; text: string }[]): string {
    if (!systems.length) return '';

    const names: string = systems.map(({ name }) => name).join(', ');
    const tables: string = systems.map(({ text }) => text).join('\n');

    return `<details>\n<summary>${names}</summary>\n\n${tables}\n</details>\n`;
}
