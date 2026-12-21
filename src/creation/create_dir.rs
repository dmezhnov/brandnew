use std::{io, path::Path};

use super::existing::Existing;
use super::get_reason::get_reason;
use super::make_dir::make_dir;
use super::outcome::Outcome;

/// Creates a directory unless something already exists at the path.
pub(crate) fn create_dir(path: &Path) -> Outcome {
    match Existing::at(path) {
        Ok(existing) if existing.is_directory() => Outcome::Exists,
        Ok(existing) => Outcome::Failed(format!("already exists as {existing}")),
        Err(e) if e.kind() == io::ErrorKind::NotFound => make_dir(path),
        Err(e) => Outcome::Failed(get_reason(path, &e)),
    }
}
