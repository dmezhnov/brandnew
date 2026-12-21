use std::{
    fs,
    path::{Path, PathBuf},
    time::SystemTime,
};

/// Something on the disk, with what a command could change in it.
#[derive(Clone, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub enum Entry {
    Directory,
    EmptyFile,
    /// The contents and the time of the last change.
    File(String, SystemTime),
    Link(PathBuf),
    Special,
}

impl Entry {
    /// Looks at the path itself, not at the target of a link.
    pub fn at(path: &Path) -> Self {
        let meta = fs::symlink_metadata(path).unwrap();

        if meta.is_symlink() {
            Self::Link(fs::read_link(path).unwrap())
        } else if meta.is_dir() {
            Self::Directory
        } else if !meta.is_file() {
            Self::Special
        } else if meta.len() == 0 {
            Self::EmptyFile
        } else {
            Self::File(fs::read_to_string(path).unwrap(), meta.modified().unwrap())
        }
    }
}
