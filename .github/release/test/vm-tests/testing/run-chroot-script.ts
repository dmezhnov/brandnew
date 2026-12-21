import { getChrootScript } from '../chroot/get-chroot-script.ts';
import { GUEST_DIR } from '../../common/guest-dir.ts';
import { GUEST_ROOT } from '../chroot/guest-root.ts';
import { writeProgram } from './write-program.ts';

/**
 * Runs the chroot script of NetBSD with <dir>/tests as the guest directory and
 * <dir>/root as the chroot; commands: the calls of mount and chroot, which only root
 * may run and stand-ins replace.
 */
export async function runChrootScript(dir: string) {
    const log: string = `${dir}/log`;

    for (const cmd of ['mount', 'chroot'])
        await writeProgram(`${dir}/bin/${cmd}`, `echo "${cmd} $*" >> ${log}`);

    const script: string = getChrootScript('netbsd')
        .replaceAll(GUEST_DIR, `${dir}/tests`)
        .replaceAll(GUEST_ROOT, `${dir}/root`);
    const r: Bun.$.ShellOutput = await Bun.$`sh -c ${script}`
        .env({ ...Bun.env, PATH: `${dir}/bin:${Bun.env.PATH}` })
        .quiet()
        .nothrow();
    const commands: string[] = (await Bun.file(log).text()).trim().split('\n');

    return { code: r.exitCode, err: r.stderr.toString(), commands };
}
