use std::{
    fs::{self, File},
    path::Path,
};

use super::make_link::make_link;
use crate::common::files::temp_dir::TempDir;

/// Whether links in the middle of a path lead where they should. Redox makes directories
/// inside a file behind a link to it, and takes a relative link that is reached through
/// another one from the wrong place.
pub fn follows_links() -> bool {
    let dir = TempDir::new();
    let at = |path: &str| dir.0.join(path);

    File::create_new(at("file")).unwrap();
    fs::create_dir_all(at("far/near")).unwrap();
    fs::create_dir_all(at("there/in")).unwrap();

    let are_made = [
        (Path::new("file"), "to-file"),
        (Path::new("far/near"), "relative"),
        (&at("far/near"), "absolute"),
        (Path::new("../../there"), "far/near/back"),
    ]
    .iter()
    .all(|(target, link)| make_link(target, &at(link)).is_ok());

    are_made
        && at("relative/back/in").is_dir()
        && at("absolute/back/in").is_dir()
        && fs::create_dir(at("to-file/x")).is_err()
}
