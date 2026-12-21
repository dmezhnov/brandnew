use std::{
    fs::{self, File},
    path::Path,
};

use super::make_dirs::make_dirs;
use super::trim_dots::trim_dots;

/// Does what the command must do with one path and returns the first word of its line.
pub fn reference(text: &str) -> &'static str {
    let path = Path::new(text);
    let wants_dir = text.ends_with('/');

    if wants_dir && path.is_dir() {
        return "exists";
    } else if fs::symlink_metadata(path).is_ok() {
        return "failed";
    }

    let dirs = if wants_dir {
        Path::new(trim_dots(text))
    } else {
        path.parent().unwrap()
    };
    let Some(made) = make_dirs(dirs) else {
        return "failed";
    };
    let succeeded = if wants_dir {
        path.is_dir()
    } else {
        File::create_new(path).is_ok()
    };

    if succeeded {
        "created"
    } else {
        made.iter().rev().for_each(|d| fs::remove_dir(d).unwrap());
        "failed"
    }
}
