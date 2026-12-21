/** Makes a libgcc_eh.a in dir with the given initial value of both mutexes. */
export async function makeLibrary(dir: string, value: string): Promise<string> {
    for (const name of ['unwind-dw2-fde', 'emutls']) {
        await Bun.write(
            `${dir}/${name}.c`,
            `static long mutex = ${value}; long *${name.replaceAll('-', '_')}(void) { return &mutex; }\n`,
        );
        await Bun.$`cd ${dir} && gcc -c ${name}.c`.quiet();
    }

    await Bun.$`cd ${dir} && ar rs lib.a unwind-dw2-fde.o emutls.o`.quiet();
    return `${dir}/lib.a`;
}
