import { ARCH_HINTS } from './arch-hints.ts';

/** What tells a target from others of its architecture, else the better known name of that; "" when there is none. */
export function getAbi(triple: string, arch: string): string {
    if (triple.endsWith('hf')) return 'hard float';
    else if (triple.endsWith('x32')) return 'x32';
    else return ARCH_HINTS[arch] ?? '';
}
