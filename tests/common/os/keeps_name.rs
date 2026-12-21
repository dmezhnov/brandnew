use std::{
    fs::{self, File},
    io,
};

use crate::common::files::temp_dir::TempDir;
use crate::common::paths::text::Text;

/// Whether a file made under this name is listed under it; an error with the reason if
/// the system refuses the name.
pub fn keeps_name(name: &Text) -> Result<bool, String> {
    let dir = TempDir::new();
    let path = dir.0.join(&name.raw);
    let found = fs::symlink_metadata(&path);

    if path.parent() != Some(&dir.0) {
        return Ok(false);
    }

    match File::create_new(&path) {
        Ok(_) => {
            let mut listed = fs::read_dir(&dir.0).unwrap();
            let first = listed.next().unwrap().unwrap().file_name();

            Ok(first == name.raw && listed.next().is_none())
        }
        Err(e) => {
            let reason = e.to_string();

            match found {
                Err(e) if e.kind() == io::ErrorKind::NotFound || e.to_string() == reason => {
                    Err(reason)
                }
                _ => Ok(false),
            }
        }
    }
}
