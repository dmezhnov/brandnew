use std::fmt::{self, Display, Formatter};

/// What holds a name.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    Directory,
    File,
    Special,
    LinkToDirectory,
    LinkToFile,
    LinkToSpecial,
    BrokenLink,
    LinkToItself,
}

impl Kind {
    pub const ALL: [Self; 8] = [
        Self::Directory,
        Self::File,
        Self::Special,
        Self::LinkToDirectory,
        Self::LinkToFile,
        Self::LinkToSpecial,
        Self::BrokenLink,
        Self::LinkToItself,
    ];

    /// Whether it serves as a directory.
    pub fn is_directory(self) -> bool {
        matches!(self, Self::Directory | Self::LinkToDirectory)
    }
}

impl Display for Kind {
    /// How the commands call it.
    fn fmt(&self, f: &mut Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Directory => "a directory",
            Self::File => "a file",
            Self::Special => "a special file",
            Self::LinkToDirectory => "a link to a directory",
            Self::LinkToFile => "a link to a file",
            Self::LinkToSpecial => "a link to a special file",
            Self::BrokenLink => "a broken link",
            Self::LinkToItself => "a link",
        })
    }
}
