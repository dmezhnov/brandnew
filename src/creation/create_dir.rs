use std::{fs, io, path::Path};

use super::make_dir::make_dir;
use super::outcome::Outcome;

/// Creates a directory unless something already exists at the path.
pub(crate) fn create_dir(path: &Path) -> Outcome {
    match fs::symlink_metadata(path) {
        Ok(_) if path.is_dir() => Outcome::Exists,
        Ok(_) => Outcome::Failed("exists and is not a directory".into()),
        Err(e) if e.kind() == io::ErrorKind::NotFound => make_dir(path),
        Err(e) => Outcome::Failed(e.to_string()),
    }
}
