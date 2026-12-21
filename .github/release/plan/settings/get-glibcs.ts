/** The oldest and the newest glibc of a Linux gnu target, as "2.17,2.43"; '' for the others. */
export function getGlibcs(min: string, max: string): string {
    if (!min.startsWith('glibc ')) return '';
    return [min, max].map((v) => v.replace('glibc ', '')).join(',');
}
