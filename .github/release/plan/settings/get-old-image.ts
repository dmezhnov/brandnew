import type { Family } from '../config/family.ts';
import type { Target } from '../config/target.ts';

/**
 * The target's old_image: required in a family with old_image_required, an https URL,
 * and rejected elsewhere (no job would use it).
 */
export function getOldImage(t: Target, family: Family): string {
    if (family.old_image_required) {
        if (!t.old_image)
            throw new Error(`${t.triple}: its family requires old_image`);

        if (!t.old_image.startsWith('https://'))
            throw new Error(`${t.triple}: old_image must be an https URL`);

        return t.old_image;
    } else if (t.old_image) {
        throw new Error(
            `${t.triple}: old_image set, but family "${t.family}" has no old_image_required`,
        );
    } else {
        return '';
    }
}
