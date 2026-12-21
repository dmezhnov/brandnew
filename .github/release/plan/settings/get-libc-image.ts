import type { LibcImage } from '../config/libc-image.ts';
import type { Target } from '../config/target.ts';

/** The target's libc_image: an https URL with the SHA-256 of the file. */
export function getLibcImage(t: Target): LibcImage | null {
    if (!t.libc_image) return null;

    const { url, sha256 }: LibcImage = t.libc_image;

    if (!url?.startsWith('https://') || !/^[0-9a-f]{64}$/.test(sha256 ?? ''))
        throw new Error(
            `${t.triple}: libc_image needs an https url and its sha256`,
        );

    return { url, sha256 };
}
