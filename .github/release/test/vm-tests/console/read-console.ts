/** What the guest of dataDir has written to its console; "" when it has none yet. */
export async function readConsole(dataDir: string): Promise<string> {
    const found: Bun.$.ShellOutput =
        await Bun.$`find ${dataDir} -name ${'*.serial.log'}`.quiet().nothrow();
    // find fails while anyvm has not made the directory yet.
    const logs: string[] = found.stdout.toString().split('\n').filter(Boolean);
    const texts: string[] = await Promise.all(
        logs.map((log) => Bun.file(log).text()),
    );

    return texts.join('').replaceAll('\0', '');
}
