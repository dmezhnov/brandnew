/** The column of a target in the table of its system: by the C library or the toolchain, where a system has several. */
export function getColumn(triple: string): string {
    if (triple.includes('-linux-gnu')) return 'glibc';
    else if (triple.includes('-linux-musl')) return 'musl (static)';
    else if (triple.endsWith('-windows-msvc')) return 'MSVC';
    else if (triple.endsWith('-windows-gnullvm')) return 'GNU LLVM';
    else if (triple.endsWith('-windows-gnu')) return 'GNU';
    else return 'Archive';
}
