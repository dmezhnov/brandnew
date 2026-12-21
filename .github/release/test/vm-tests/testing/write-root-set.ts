/** Writes <dir>/tests/root.tgz, a base set with a file in each directory of NetBSD. */
export async function writeRootSet(dir: string): Promise<void> {
    for (const f of [
        'bin/sh',
        'lib/l',
        'libexec/e',
        'usr/bin/uname',
        'usr/bin/cc',
        'usr/lib/l',
        'usr/libexec/ld.elf_so',
    ])
        await Bun.write(`${dir}/set/${f}`, f);

    await Bun.$`mkdir ${dir}/tests && tar -czf ${dir}/tests/root.tgz -C ${dir}/set .`;
}
