/** The load commands of macOS programs. */
export const LC: {
    LOAD_DYLIB: number;
    VERSION_MIN_MACOSX: number;
    BUILD_VERSION: number;
} = {
    LOAD_DYLIB: 0xc,
    VERSION_MIN_MACOSX: 0x24,
    BUILD_VERSION: 0x32,
};
