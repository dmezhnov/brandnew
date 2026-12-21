use std::{fs::OpenOptions, path::Path};

use super::created_dirs::CreatedDirs;
use super::get_reason::get_reason;
use super::outcome::Outcome;

/// Creates the file and its missing parents; a failure removes the parents it created.
/// A file that already exists is never overwritten.
pub(crate) fn make_file(path: &Path) -> Outcome {
    let mut created: CreatedDirs = CreatedDirs::default();

    if let Some(parent) = path.parent() {
        if let Err(e) = created.create_all(parent) {
            return Outcome::Failed(get_reason(path, &e));
        }
    }

    match OpenOptions::new().write(true).create_new(true).open(path) {
        Ok(_) => {
            created.keep();
            Outcome::Created
        }
        Err(e) => Outcome::Failed(get_reason(path, &e)),
    }
}
