/** The lines of the zip's members, as `ls -l` shows them. */
export async function zipListing(archive: string): Promise<string[]> {
    const info: string = await Bun.$`unzip -Z ${archive}`.text();

    return info.split('\n').filter((l) => /^[-d]\S+ .* brandnew-/.test(l));
}
