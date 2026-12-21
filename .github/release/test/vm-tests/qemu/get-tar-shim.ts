/**
 * The sh script that runs tar with its arguments, but unpacks archive in place of the QEMU
 * that AnyVM downloads for guests of arch, and then writes the file used.
 */
export function getTarShim(
    tar: string,
    arch: string,
    archive: string,
    used: string,
): string {
    return [
        '#!/bin/sh',
        'for arg; do',
        '    shift',
        '    case $arg in',
        `        */qemu-*-${arch}-*.tar.zst) arg='${archive}'; : > '${used}' ;;`,
        '    esac',
        '    set -- "$@" "$arg"',
        'done',
        `exec '${tar}' "$@"`,
        '',
    ].join('\n');
}
