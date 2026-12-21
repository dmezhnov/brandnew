use std::{borrow::Cow, ffi::OsStr};

use super::escape_control_chars::escape_control_chars;

/// The path as it is printed: `''` when empty, control characters escaped, bytes that
/// are not valid Unicode replaced.
pub(crate) fn shown_path(raw: &OsStr) -> Cow<'_, str> {
    let text: Cow<'_, str> = raw.to_string_lossy();

    if text.is_empty() {
        "''".into()
    } else if text.contains(char::is_control) {
        escape_control_chars(&text).into()
    } else {
        text
    }
}
