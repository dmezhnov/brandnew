use std::{
    io,
    path::{Component, Path, PathBuf},
};

use super::fails_with::fails_with;

/// The path without every "name/.." whose name does not exist or is too long for the
/// system: "x" for "x/../x". An existing name stays, since ".." after a link leads to
/// the parent of its target.
/// A "/" or "/." at the end is dropped too.
pub(crate) fn drop_missing(path: &Path) -> PathBuf {
    let mut kept: PathBuf = PathBuf::new();

    for component in path.components() {
        let is_dropped: bool = component == Component::ParentDir
            && kept.file_name().is_some_and(|name| {
                fails_with(&kept, io::ErrorKind::NotFound)
                    || fails_with(Path::new(name), io::ErrorKind::InvalidFilename)
            });

        if is_dropped {
            kept.pop();
        } else {
            kept.push(component);
        }
    }

    if kept.as_os_str().is_empty() {
        kept.push(".");
    }

    kept
}
