// How a guest OS mounts /dev and a directory of its own inside the chroot, and what of
// root.tgz the programs need; the whole set of NetBSD is several times larger.
export const CHROOT: Record<
    string,
    { dev: string; dir: string; members: string }
> = {
    netbsd: {
        dev: 'mount -t null /dev',
        dir: 'mount -t null',
        members:
            './bin ./lib ./libexec ./usr/bin/uname ./usr/lib ./usr/libexec',
    },
    freebsd: {
        dev: 'mount -t devfs devfs',
        dir: 'mount -t nullfs',
        members: '', // freebsd-sysroot.bun.ts packs only what is needed
    },
};
