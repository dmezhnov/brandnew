use std::{
    ffi::OsStr,
    path::{is_separator, Path},
};

/// Whether only a directory can have this path: it ends in a separator or in the name
/// "." or "..".
pub(crate) fn names_directory(raw: &OsStr) -> bool {
    let bytes: &[u8] = raw.as_encoded_bytes();
    let before_dot: &[u8] = bytes.strip_suffix(b".").unwrap_or(bytes);
    let has_end: bool = before_dot.last().is_some_and(|&b| is_separator(b.into()));

    has_end || Path::new(raw).file_name().is_none()
}
