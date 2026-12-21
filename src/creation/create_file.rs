use std::{io, path::Path};

use super::existing::Existing;
use super::get_reason::get_reason;
use super::make_file::make_file;
use super::outcome::Outcome;

/// Creates an empty file unless something already exists at the path.
pub(crate) fn create_file(path: &Path) -> Outcome {
    match Existing::at(path) {
        Ok(existing) => Outcome::Failed(format!("already exists as {existing}")),
        Err(e) if e.kind() == io::ErrorKind::NotFound => make_file(path),
        Err(e) => Outcome::Failed(get_reason(path, &e)),
    }
}
