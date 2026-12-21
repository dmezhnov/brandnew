/**
 * The mirrors of a server, by the beginning of its URLs. They need not be trusted: every
 * download is checked against its hash.
 */
export const MIRRORS: Record<string, string[]> = {
    'https://cdn.netbsd.org/pub/NetBSD/': [
        'https://ftp.fau.de/netbsd/',
        'https://ftp.jaist.ac.jp/pub/NetBSD/',
    ],
};
