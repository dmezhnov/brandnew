/**
 * apt-get install with the files in dir. Its download user cannot enter the runner's
 * home directory, hence the sandbox option.
 */
export function getInstallArgs(
    dir: string,
    names: string[],
    mode: '--download-only' | '--no-download',
): string[] {
    return [
        'apt-get',
        'install',
        '-qy',
        '--no-install-recommends',
        '-o',
        `Dir::Cache::archives=${dir}`,
        '-o',
        'APT::Sandbox::User=root',
        '-o',
        'Acquire::http::Timeout=20',
        mode,
        ...names,
    ];
}
