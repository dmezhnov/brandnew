use std::{
    io::{Error, ErrorKind},
    path::Path,
};

use super::bad_address::BAD_ADDRESS;
use super::general_failure::GENERAL_FAILURE;
use super::has_long_name::has_long_name;
use super::kind_reason::kind_reason;
use super::may_be_too_long::may_be_too_long;
use super::name_reason::name_reason;
use super::not_utf8::NOT_UTF8;
use super::vague_reason::vague_reason;
use crate::texts::{fill, TEXTS};

/// The reason for an error of the system about this path, in our own words. An error
/// that has none keeps its number.
pub(crate) fn system_reason(path: &Path, error: &Error) -> String {
    let code: Option<i32> = error.raw_os_error();
    let is_not_utf8: bool = path.to_str().is_none() && code.is_some_and(|c| NOT_UTF8.contains(&c));

    let is_too_long: bool = cfg!(windows) && code == Some(GENERAL_FAILURE) && may_be_too_long(path);

    let known: Option<&str> = match error.kind() {
        ErrorKind::InvalidFilename => Some(name_reason(path)),
        ErrorKind::InvalidInput => Some(vague_reason(path)),
        _ if is_not_utf8 => Some(TEXTS.forbidden_characters),
        _ if is_too_long => Some(TEXTS.path_too_long),
        ErrorKind::IsADirectory if may_be_too_long(path) => Some(TEXTS.path_too_long),
        ErrorKind::NotFound if cfg!(windows) && has_long_name(path) => Some(TEXTS.name_too_long),
        kind => kind_reason(kind)
            .or_else(|| (cfg!(unix) && code == Some(BAD_ADDRESS)).then(|| name_reason(path))),
    };

    known.map_or_else(
        || {
            let number: String = code.map_or_else(|| "?".into(), |c| c.to_string());

            fill(TEXTS.unexpected_error, &[("number", &number)])
        },
        String::from,
    )
}

#[cfg(test)]
mod tests {
    use std::{
        io::{Error, ErrorKind},
        path::Path,
    };

    use super::system_reason;

    /// An error without a text of ours keeps the number of the system.
    #[test]
    fn unknown_error_keeps_its_number() {
        for (error, reason) in [
            (
                Error::from_raw_os_error(9_999),
                "unexpected system error 9999",
            ),
            (Error::from(ErrorKind::Other), "unexpected system error ?"),
            (
                Error::from(ErrorKind::StorageFull),
                "no space left on the disk",
            ),
            (Error::from(ErrorKind::InvalidInput), "name too long"),
        ] {
            assert_eq!(system_reason(Path::new("a"), &error), reason);
        }
    }

    /// Wine finds no name that is too long; a missing drive is still not found.
    #[cfg(windows)]
    #[test]
    fn long_name_that_is_not_found_is_too_long() {
        let long = "a".repeat(256);
        let on_no_drive = format!(r"Q:\{long}");

        for (path, reason) in [
            ("a", "path not found"),
            (long.as_str(), "name too long"),
            (on_no_drive.as_str(), "path not found"),
        ] {
            let error = Error::from(ErrorKind::NotFound);

            assert_eq!(system_reason(Path::new(path), &error), reason);
        }
    }

    /// Wine calls a path too long a device that fails; a short path keeps the number.
    #[cfg(windows)]
    #[test]
    fn general_failure_of_a_long_path_is_its_length() {
        let long = "a/".repeat(130);

        for (path, reason) in [
            ("a", "unexpected system error 31"),
            (long.as_str(), "path too long"),
        ] {
            let error = Error::from_raw_os_error(31);

            assert_eq!(system_reason(Path::new(path), &error), reason);
        }
    }

    /// Cygwin calls a path a directory if its limit cuts it right after a separator.
    #[cfg(unix)]
    #[test]
    fn long_path_called_a_directory_is_too_long() {
        let long = "a/".repeat(16_383) + "a";

        for (path, reason) in [
            ("a", "unexpected system error 21"),
            (long.as_str(), "path too long"),
        ] {
            let error = Error::from_raw_os_error(21);

            assert_eq!(system_reason(Path::new(path), &error), reason);
        }
    }

    /// macOS has a number of its own for a name that is not UTF-8.
    #[cfg(unix)]
    #[test]
    fn name_that_is_not_utf8_has_forbidden_characters() {
        use std::{ffi::OsStr, os::unix::ffi::OsStrExt};

        let path = Path::new(OsStr::from_bytes(b"a\xff"));
        let forbidden = "name has characters that are not allowed here";

        for (path, code, reason) in [
            (path, 9_999, "unexpected system error 9999"),
            (path, 84, forbidden),
            (Path::new("a"), 84, "unexpected system error 84"),
            (Path::new("a"), 14, "path too long"),
        ] {
            assert_eq!(system_reason(path, &Error::from_raw_os_error(code)), reason);
        }
    }
}
