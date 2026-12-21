use std::{ffi::OsStr, path::PathBuf};

/// A name of the same length that no system refuses for its characters: "a" stands for
/// every ASCII character and for bytes that are not UTF-8.
pub(crate) fn harmless_name(name: &OsStr) -> PathBuf {
    name.to_string_lossy()
        .chars()
        .map(|c| {
            if c.is_ascii() || c == char::REPLACEMENT_CHARACTER {
                'a'
            } else {
                c
            }
        })
        .collect::<String>()
        .into()
}

#[cfg(test)]
mod tests {
    use std::{ffi::OsStr, path::Path};

    use super::harmless_name;

    /// The length stays, the ASCII characters do not.
    #[test]
    fn name_keeps_its_length() {
        for (name, harmless) in [("a*b?", "aaaa"), ("ж: \n", "жaaa"), ("", "")] {
            assert_eq!(harmless_name(OsStr::new(name)), Path::new(harmless));
        }
    }
}
