use std::{fs, path::Path};

/// Creates a directory and its missing parents in the order of `fs::create_dir_all`: up
/// to the first one that can be created, then down again. The order matters on Windows,
/// where "x/.." needs no "x". If one cannot be created, removes the others. Returns
/// those it created.
pub fn make_dirs(dir: &Path) -> Option<Vec<&Path>> {
    let mut missing = Vec::new();
    let mut made = Vec::new();

    for d in dir.ancestors() {
        if d.as_os_str().is_empty() || d.is_dir() {
            break;
        } else if fs::create_dir(d).is_ok() {
            made.push(d);
            break;
        } else {
            missing.push(d);
        }
    }

    for d in missing.into_iter().rev() {
        if d.is_dir() {
            continue;
        } else if fs::create_dir(d).is_ok() {
            made.push(d);
        } else {
            made.iter().rev().for_each(|d| fs::remove_dir(d).unwrap());
            return None;
        }
    }

    Some(made)
}
