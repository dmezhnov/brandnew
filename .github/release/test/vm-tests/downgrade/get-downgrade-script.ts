import { GUEST_DIR } from '../../common/guest-dir.ts';
import { UNAME_MARK } from '../../common/uname-mark.ts';
import { DOWNGRADE_COMMANDS } from './downgrade-commands.ts';

/**
 * The sh script that writes the sets set0.tar.xz, set1.tar.xz, ... of the test directory over
 * the system of a guest. The next start is of their release.
 */
export function getDowngradeScript(os: string, sets: number): string {
    const how: { before: string; tar: string; after: string } | undefined =
        DOWNGRADE_COMMANDS[os];

    if (!how) throw new Error(`no downgrade commands for ${os}`);

    const tar: string = `/rescue/tar -xpf - ${how.tar}`.trimEnd();

    return [
        'set -e',
        `echo "${UNAME_MARK} $(uname -a)"`,
        `cd ${GUEST_DIR}`,
        how.before,
        // Programs of /rescue are static: they run while the libraries change.
        ...Array.from(
            { length: sets },
            (_, i) => `xz -dc set${i}.tar.xz | ${tar} -C /`,
        ),
        // Nothing halts the guest: the next start checks its disk.
        how.after,
        '',
    ].join('\n');
}
