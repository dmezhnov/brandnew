/** The members of a gzipped initramfs, as `ls -l` shows them; dir takes a copy of it. */
export async function listInitrd(
    gz: Uint8Array<ArrayBuffer>,
    dir: string,
): Promise<string[]> {
    const archive: string = `${dir}/x.cpio`;

    await Bun.write(archive, Bun.gunzipSync(gz));

    const list: string = await Bun.$`cpio -itv --quiet < ${archive}`.text();

    return list.trim().split('\n');
}
