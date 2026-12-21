import { writeTree } from './write-tree.ts';

/** Makes an ext4 image of these files in dir; returns its path. */
export async function makeImage(
    dir: string,
    files: Record<string, string>,
): Promise<string> {
    const img: string = `${dir}/image.img`;

    await writeTree(`${dir}/image`, files);
    await Bun.$`mke2fs -q -t ext4 -d ${dir}/image ${img} 8M`;
    return img;
}
