import { MSYS2_ENVS } from './msys2-envs.ts';
import type { Target } from '../config/target.ts';

/** The target's msys2 environment: a known one, and only on a Windows runner. */
export function getMsys2Env(t: Target, runner: string): string {
    if (!t.msys2) {
        return '';
    } else if (!MSYS2_ENVS.includes(t.msys2)) {
        throw new Error(
            `${t.triple}: unknown msys2 environment "${t.msys2}" (one of ${MSYS2_ENVS.join(', ')})`,
        );
    } else if (!runner.startsWith('windows')) {
        throw new Error(
            `${t.triple}: msys2 needs a Windows runner, not ${runner}`,
        );
    } else {
        return t.msys2;
    }
}
