/** A line of `apt-get --print-uris` for a package file on the given mirror. */
export const getLine: (
    mirror: string,
    file: string,
    hash?: string,
) => string = (mirror: string, file: string, hash = 'SHA512:ab') =>
    `'http://${mirror}/pool/${file}' ${file} 100 ${hash}`;
