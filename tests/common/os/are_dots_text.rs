use std::{
    fs::{self, File},
    path::Path,
};

use super::make_link::make_link;
use crate::common::files::temp_dir::TempDir;

/// Whether the system resolves "." and ".." in the text of a path, without a look at what
/// has the name before them: "file/.." then leads to the directory of the file, and
/// "link/.." to that of the link. A look at "file/.." does not tell: macOS lets root have
/// it, but creates nothing through it.
pub fn are_dots_text() -> bool {
    let dir = TempDir::new();
    let is_there = |path: &str| fs::symlink_metadata(dir.0.join(path)).is_ok();

    File::create_new(dir.0.join("file")).unwrap();
    fs::create_dir_all(dir.0.join("far/dir")).unwrap();

    let has_link = make_link(Path::new("far/dir"), &dir.0.join("link")).is_ok();

    File::create_new(dir.0.join("file/../new")).is_ok() || (has_link && !is_there("link/../dir"))
}
