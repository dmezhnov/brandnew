/// Replaces control characters by their escapes, e.g. a line break by `\n`, so that
/// a name cannot forge output lines or control the terminal.
pub(crate) fn escape_control_chars(text: &str) -> String {
    text.chars()
        .map(|c| {
            if c.is_control() {
                c.escape_default().to_string()
            } else {
                c.to_string()
            }
        })
        .collect()
}
