/** The last part of a path of Windows or Unix. */
export function getFileName(path: string): string {
    return path.split(/[\\/]/).pop() ?? path;
}
