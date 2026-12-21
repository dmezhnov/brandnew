/** The sorted paths in a tar.gz archive. */
export async function listing(archive: string): Promise<string[]> {
    const names: string = await Bun.$`tar -t -z -f ${archive}`.text();

    return names.trim().split('\n').sort();
}
