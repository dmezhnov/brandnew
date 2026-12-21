// MSYS2 environments (https://www.msys2.org/docs/environments/); the CI job installs
// gcc of the named one and puts its bin directory on PATH.
export const MSYS2_ENVS: string[] = [
    'MINGW32',
    'MINGW64',
    'UCRT64',
    'CLANG64',
    'CLANGARM64',
];
