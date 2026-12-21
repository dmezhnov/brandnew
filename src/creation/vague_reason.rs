use std::{ffi::OsStr, fs, path::Path};

use super::has_forbidden_characters::has_forbidden_characters;
use crate::texts::TEXTS;

/// What is wrong with a name of a path that the system only calls invalid, too long or
/// not: the one it stopped at is the first that does not exist.
pub(crate) fn vague_reason(path: &Path) -> &'static str {
    let refused: Option<&str> = path
        .ancestors()
        .take_while(|a| !a.as_os_str().is_empty() && fs::symlink_metadata(a).is_err())
        .last()
        .and_then(Path::file_name)
        .and_then(OsStr::to_str);

    if path.to_str().is_none() || refused.is_some_and(has_forbidden_characters) {
        TEXTS.forbidden_characters
    } else {
        TEXTS.name_too_long
    }
}

#[cfg(test)]
mod tests {
    use std::path::Path;

    use super::vague_reason;

    /// The characters of the first missing name decide, not those behind it.
    #[test]
    fn first_missing_name_decides() {
        let forbidden = "name has characters that are not allowed here";

        for (path, reason) in [
            ("brandnew-*/missing", forbidden),
            ("brandnew-\n", forbidden),
            ("brandnew-файл.x/a*b", "name too long"),
        ] {
            assert_eq!(vague_reason(&Path::new("/").join(path)), reason, "{path}");
            assert_eq!(vague_reason(Path::new(path)), reason, "{path}");
        }
    }

    /// Bytes that are not UTF-8 are refused wherever they are.
    #[cfg(unix)]
    #[test]
    fn bytes_that_are_not_utf8_are_forbidden() {
        use std::{ffi::OsStr, os::unix::ffi::OsStrExt};

        assert_eq!(
            vague_reason(Path::new(OsStr::from_bytes(b"brandnew-missing/\xff/a"))),
            "name has characters that are not allowed here"
        );
    }
}
