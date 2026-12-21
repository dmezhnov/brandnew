use std::{
    collections::BTreeSet,
    fs,
    path::{Path, PathBuf},
};

use super::entry::Entry;

/// Everything below `top`, with the path from there.
pub fn tree(top: &Path) -> BTreeSet<(PathBuf, Entry)> {
    let mut found = BTreeSet::new();
    let mut unread = vec![PathBuf::new()];

    while let Some(dir) = unread.pop() {
        for name in fs::read_dir(top.join(&dir)).unwrap() {
            let path = dir.join(name.unwrap().file_name());
            let entry = Entry::at(&top.join(&path));

            if entry == Entry::Directory {
                unread.push(path.clone());
            }

            found.insert((path, entry));
        }
    }

    found
}
