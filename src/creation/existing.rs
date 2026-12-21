use std::{fs, io, path::Path};

use crate::texts::TEXTS;

/// What is already there under a name.
#[derive(Clone, Copy, PartialEq, Eq)]
pub(crate) enum Existing {
    Directory,
    File,
    Special,
    LinkToDirectory,
    LinkToFile,
    LinkToSpecial,
    BrokenLink,
    Link,
}

impl Existing {
    /// Looks at the path itself, then, if it is a link, at its target.
    pub(crate) fn at(path: &Path) -> io::Result<Self> {
        let meta: fs::Metadata = fs::symlink_metadata(path)?;

        Ok(if meta.is_symlink() {
            match fs::metadata(path) {
                Ok(target) if target.is_dir() => Self::LinkToDirectory,
                Ok(target) if target.is_file() => Self::LinkToFile,
                Ok(_) => Self::LinkToSpecial,
                Err(e) if e.kind() == io::ErrorKind::NotFound => Self::BrokenLink,
                Err(_) => Self::Link,
            }
        } else if meta.is_dir() {
            Self::Directory
        } else if meta.is_file() {
            Self::File
        } else {
            Self::Special
        })
    }

    /// Whether it serves as a directory.
    pub(crate) fn is_directory(self) -> bool {
        matches!(self, Self::Directory | Self::LinkToDirectory)
    }

    /// Its name with the article: "a file".
    pub(crate) fn name(self) -> &'static str {
        match self {
            Self::Directory => TEXTS.directory,
            Self::File => TEXTS.file,
            Self::Special => TEXTS.special_file,
            Self::LinkToDirectory => TEXTS.link_to_directory,
            Self::LinkToFile => TEXTS.link_to_file,
            Self::LinkToSpecial => TEXTS.link_to_special_file,
            Self::BrokenLink => TEXTS.broken_link,
            Self::Link => TEXTS.link,
        }
    }
}
