/**
 * Drops the directories from the library names of a linker script such as libc.so. They
 * name the libraries of the machine, whose glibc is newer; a bare name is looked up
 * next to the script.
 */
export function dropDirs(script: string): string {
    return script.replace(/(?<=\s)\/\S+\/(?=[^\s/]+\s)/g, '');
}
