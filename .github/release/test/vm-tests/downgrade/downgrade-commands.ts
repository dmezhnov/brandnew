/**
 * What a guest OS needs when the sets of an older release are written over it: before them,
 * the arguments of its tar that leave alone what the guest must keep (tar), and after them.
 */
export const DOWNGRADE_COMMANDS: Record<
    string,
    { before: string; tar: string; after: string }
> = {
    netbsd: {
        // The older system lacks what the newer start script waits for: enough entropy.
        before: 'echo \'entropy=""\' >> /etc/rc.conf',
        tar: '',
        after: '/rescue/sync',
    },
    freebsd: {
        // Files that nobody may change, such as libc, would stay.
        before: '/rescue/chflags -R noschg /bin /sbin /lib /libexec /usr /var/empty',
        // The settings of AnyVM are in /etc; the newer loader starts older kernels too.
        // Without ^ a pattern also leaves out usr/share/etc.
        tar: "--no-fflags --exclude '^./etc' --exclude '^./boot/[!k]*' --exclude '^./usr/include'",
        // sync only begins to write here; the system itself writes a change within 30 s.
        after: 'for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do /rescue/sync; sleep 3; done',
    },
};
