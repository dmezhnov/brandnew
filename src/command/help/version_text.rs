/// The text of `--version`: the package name and version.
pub(crate) fn version_text() -> &'static str {
    concat!(env!("CARGO_PKG_NAME"), " ", env!("CARGO_PKG_VERSION"), "\n")
}
