/**
 * The tag of the draft that becomes the release of the tag. It is another one, since gh looks
 * a release up by its tag and the old release still has the final one.
 */
export function getDraftTag(tag: string): string {
    return `${tag}-draft`;
}
