/** Whether a program linked with the library sees both mutexes as 12 zero bytes. */
export async function areMutexesZero(
    dir: string,
    library: string,
): Promise<boolean> {
    await Bun.write(
        `${dir}/main.c`,
        'int *unwind_dw2_fde(void); int *emutls(void);\n' +
            'int main(void) { int *a = unwind_dw2_fde(), *b = emutls();\n' +
            'return (a[0] | a[1] | a[2] | b[0] | b[1] | b[2]) != 0; }\n',
    );
    await Bun.$`gcc ${dir}/main.c ${library} -o ${dir}/main`.quiet();
    return (await Bun.$`${dir}/main`.quiet().nothrow()).exitCode === 0;
}
