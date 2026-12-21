use std::{
    fs::{self, File},
    path::Path,
};

use super::drop_missing::drop_missing;
use super::make_dirs::make_dirs;

/// Does what the command must do with one path and returns the first word of its line.
pub fn reference(text: &str) -> &'static str {
    let kept = drop_missing(text);
    let path = Path::new(&kept);
    let wants_dir = matches!(text.rsplit('/').next(), Some("" | "." | ".."));

    if wants_dir && path.is_dir() {
        return "exists";
    } else if fs::symlink_metadata(path).is_ok() {
        return "failed";
    }

    let dirs = if wants_dir {
        path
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
