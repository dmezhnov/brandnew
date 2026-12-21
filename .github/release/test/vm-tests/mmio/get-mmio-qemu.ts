/**
 * The sh script that starts QEMU (the program qemu) with its arguments, but with the disk and
 * the network card outside the PCI bus and with a device tree instead of ACPI.
 */
export function getMmioQemu(qemu: string): string {
    return [
        '#!/bin/sh',
        'for arg; do',
        '    shift',
        '    case $arg in',
        '        virt,*) arg=$arg,acpi=off ;;',
        '        virtio-blk-pci,*) arg=virtio-blk-device,${arg#*,} ;;',
        '        virtio-net-pci,*) arg=virtio-net-device,${arg#*,} ;;',
        '    esac',
        '    set -- "$@" "$arg"',
        'done',
        `exec '${qemu}' "$@"`,
        '',
    ].join('\n');
}
