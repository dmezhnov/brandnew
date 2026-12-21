use std::{ffi::OsStr, path::Path};

use super::create_dir::create_dir;
use super::create_file::create_file;
use super::outcome::Outcome;

/// Creates one path: a directory when it ends in '/', otherwise an empty file.
pub fn create(raw: &OsStr) -> Outcome {
    if raw.is_empty() {
        return Outcome::Failed("empty path".into());
    }

    let path: &Path = Path::new(raw);

    if raw.as_encoded_bytes().ends_with(b"/") {
        create_dir(path)
    } else {
        create_file(path)
    }
}
