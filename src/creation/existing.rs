use std::{
    fmt::{self, Display, Formatter},
    fs, io,
    path::Path,
};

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
}

impl Display for Existing {
    /// Its name with the article: "a file".
    fn fmt(&self, f: &mut Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Directory => "a directory",
            Self::File => "a file",
            Self::Special => "a special file",
            Self::LinkToDirectory => "a link to a directory",
            Self::LinkToFile => "a link to a file",
            Self::LinkToSpecial => "a link to a special file",
            Self::BrokenLink => "a broken link",
            Self::Link => "a link",
        })
    }
}
