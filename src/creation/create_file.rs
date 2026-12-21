use std::{fs, io, path::Path};

use super::make_file::make_file;
use super::outcome::Outcome;

/// Creates an empty file unless something already exists at the path.
pub(crate) fn create_file(path: &Path) -> Outcome {
    match fs::symlink_metadata(path) {
        Ok(meta) if meta.is_dir() => Outcome::Failed("is an existing directory".into()),
        Ok(_) => Outcome::Failed("file already exists".into()),
        Err(e) if e.kind() == io::ErrorKind::NotFound => make_file(path),
        Err(e) => Outcome::Failed(e.to_string()),
    }
}
