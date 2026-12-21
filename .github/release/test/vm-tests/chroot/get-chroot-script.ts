import { CHROOT } from './chroot.ts';
import { GUEST_DIR } from '../../common/guest-dir.ts';
import { GUEST_ROOT } from './guest-root.ts';

/**
 * The sh script that unpacks root.tgz in the guest and runs run.sh inside it. The
 * test directory and /dev are mounted there, so every path is the same as outside.
 */
export function getChrootScript(os: string): string {
    const how: { dev: string; dir: string; members: string } | undefined =
        CHROOT[os];

    if (!how) throw new Error(`no chroot commands for ${os}`);

    const root: string = GUEST_ROOT;

    return [
        'set -e',
        `mkdir -p ${root}`,
        `tar -xzpf ${GUEST_DIR}/root.tgz -C ${root} ${how.members}`.trimEnd(),
        `mkdir -p ${root}/dev ${root}/tmp ${root}${GUEST_DIR}`,
        `chmod 1777 ${root}/tmp`,
        `${how.dev} ${root}/dev`,
        `${how.dir} ${GUEST_DIR} ${root}${GUEST_DIR}`,
        `exec chroot ${root} /bin/sh ${GUEST_DIR}/run.sh`,
        '',
    ].join('\n');
}
