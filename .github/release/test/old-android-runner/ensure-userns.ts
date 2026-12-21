import { run } from '../../../../scripts/common/run.ts';
import { APPARMOR } from './apparmor.ts';
import { usernsWorks } from './userns-works.ts';

/** Makes unprivileged user namespaces usable or throws, saying why. */
export async function ensureUserns(): Promise<void> {
    if (await usernsWorks()) return;

    if (!(await Bun.file(APPARMOR).exists()))
        throw new Error(
            'unshare --user --pid fails and no AppArmor limit to lift',
        );

    await run(
        Bun.$`sudo -n sysctl -w kernel.apparmor_restrict_unprivileged_userns=0`,
        'user namespaces are blocked by AppArmor and sudo -n sysctl',
    );

    if (!(await usernsWorks()))
        throw new Error(
            'user namespaces still fail after lifting the AppArmor limit',
        );
}
