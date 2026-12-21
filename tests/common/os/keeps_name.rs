use std::{
    fs::{self, File},
    io,
};

use crate::common::files::temp_dir::TempDir;
use crate::common::paths::text::Text;

/// Whether a file made under this name is listed under it; an error if the system refuses
/// the name.
pub fn keeps_name(name: &Text) -> Result<bool, ()> {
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
        Err(refused) => match found {
            Err(e) if [io::ErrorKind::NotFound, refused.kind()].contains(&e.kind()) => Err(()),
            _ => Ok(false),
        },
    }
}
