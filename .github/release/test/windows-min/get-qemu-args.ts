/** The arguments of QEMU for a PC that installs Windows from the first ISO of the two. */
export function getQemuArgs(disk: string, isos: [string, string]): string[] {
    const cds: string[] = isos.flatMap((iso, i) => [
        '-drive',
        `file=${iso},media=cdrom,if=ide,index=${i + 2}`,
    ]);

    return [
        ...['-accel', 'kvm', '-cpu', 'host', '-M', 'pc'],
        ...['-smp', '4', '-m', '4096'],
        ...['-drive', `file=${disk},if=ide,index=0,cache=unsafe,discard=unmap`],
        ...cds,
        ...['-boot', 'order=cd', '-rtc', 'base=localtime', '-nic', 'none'],
        ...['-display', 'none', '-monitor', 'none', '-serial', 'stdio'],
    ];
}
