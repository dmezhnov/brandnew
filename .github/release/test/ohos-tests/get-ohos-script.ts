import { getGuestScript } from '../common/get-guest-script.ts';
import { GUEST_DIR } from './guest-dir.ts';

/** The tests of the guest directory, with the temporary directory inside it. */
export function getOhosScript(names: string[]): string {
    return [
        `mkdir -p ${GUEST_DIR}/tmp`,
        `TMPDIR=${GUEST_DIR}/tmp; export TMPDIR`,
        getGuestScript(names, GUEST_DIR),
    ].join('\n');
}
