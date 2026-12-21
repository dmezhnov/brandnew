use std::{
    ffi::OsStr,
    path::{Path, PathBuf},
};

use super::create_dir::create_dir;
use super::create_file::create_file;
use super::drop_missing::drop_missing;
use super::names_directory::names_directory;
use super::outcome::Outcome;
use crate::texts::TEXTS;

/// Creates one path: a directory when it ends in '/' or in the name "." or "..", otherwise
/// an empty file.
pub fn create(raw: &OsStr) -> Outcome {
    if raw.is_empty() {
        return Outcome::Failed(TEXTS.empty_path.into());
    }

    let path: PathBuf = drop_missing(Path::new(raw));

    if names_directory(raw) {
        create_dir(&path)
    } else {
        create_file(&path)
    }
}
