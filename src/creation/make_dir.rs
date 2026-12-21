use std::path::Path;

use super::created_dirs::CreatedDirs;
use super::outcome::Outcome;

/// Creates the directory and its missing parents; a failure removes those it created.
pub(crate) fn make_dir(path: &Path) -> Outcome {
    let mut created: CreatedDirs = CreatedDirs::default();

    match created.create_all(path) {
        Ok(()) => {
            created.keep();
            Outcome::Created
        }
        Err(e) => Outcome::Failed(e.to_string()),
    }
}
