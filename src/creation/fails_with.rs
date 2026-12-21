use std::{fs, io, path::Path};

/// Whether a look at the path itself fails with this error.
pub(crate) fn fails_with(path: &Path, kind: io::ErrorKind) -> bool {
    fs::symlink_metadata(path).is_err_and(|e| e.kind() == kind)
}
