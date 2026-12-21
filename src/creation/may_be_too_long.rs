use std::path::{self, Path, PathBuf};

/// Whether the path, with the current directory before a relative one, is longer than
/// the 259 characters that every Windows takes. Cygwin cannot complete a path too long: it is
/// counted as it is.
pub(crate) fn may_be_too_long(path: &Path) -> bool {
    let full: PathBuf = path::absolute(path).unwrap_or_else(|_| path.into());

    full.to_string_lossy().encode_utf16().count() > 259
}

#[cfg(test)]
mod tests {
    use std::path::Path;

    use super::may_be_too_long;

    /// Characters count, not bytes.
    #[test]
    fn characters_are_counted() {
        let root = if cfg!(windows) { r"C:\" } else { "/" };
        let rest = 259_usize.saturating_sub(root.len());

        for (len, is_long) in [(1, false), (rest, false), (rest.saturating_add(1), true)] {
            let path = Path::new(root).join("ж".repeat(len));

            assert_eq!(may_be_too_long(&path), is_long, "{len}");
        }

        assert!(may_be_too_long(Path::new(&"a/".repeat(130))));
    }
}
