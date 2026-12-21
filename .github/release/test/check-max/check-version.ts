import { output } from '../../common/output.ts';
import type { Entry } from '../../plan/config/entry.ts';
import { checkAndroid } from './check-android.ts';
import { checkRelease } from './check-release.ts';
import { checkWindows } from './check-windows.ts';
import { getActionScript } from './get-action-script.ts';
import { getRegistryValue } from './get-registry-value.ts';

/** Checks the system the tests of a target run on, returns what was found. */
export async function checkVersion(
    e: Pick<Entry, 'os' | 'max' | 'glibcs' | 'runner'>,
): Promise<string> {
    if (e.glibcs) {
        return 'the tests check their glibc';
    } else if (!e.max) {
        return 'no newest version is named';
    } else if (e.os === 'macos') {
        checkRelease(
            'macOS',
            await output(['sw_vers', '-productVersion']),
            e.max,
        );
    } else if (e.os === 'cygwin') {
        checkRelease('Cygwin', await output(['uname', '-r']), e.max);
    } else if (e.os === 'fuchsia') {
        checkRelease('Fuchsia', Bun.env.FUCHSIA_VERSION ?? '', e.max);
    } else if (e.os === 'android') {
        checkAndroid(await getActionScript(), e.max);
    } else if (e.os === 'windows' && !e.runner.startsWith('windows-')) {
        return `Wine runs the programs, not Windows ${e.max}`;
    } else if (e.os === 'windows') {
        checkWindows(
            await getRegistryValue('ProductName'),
            await getRegistryValue('DisplayVersion'),
            e.max,
        );
    } else {
        throw new Error(`no way to check the version of ${e.os}`);
    }

    return `${e.os} ${e.max}`;
}
