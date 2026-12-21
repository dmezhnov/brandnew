use std::io::Write;

/// Writes the text; a failed write is ignored.
pub(crate) fn print(mut out: impl Write, text: &str) {
    let _ = out.write_all(text.as_bytes());
}
