/** The architecture of a triple; with the last part of the triple where only that tells two versions apart. */
export function getArch(triple: string, isAmbiguous: boolean): string {
    const parts: string[] = triple.split('-');

    return isAmbiguous ? `${parts[0]}-${parts.at(-1)}` : `${parts[0]}`;
}
