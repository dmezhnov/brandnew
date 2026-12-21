use std::fmt::{self, Display, Formatter};

/// What a path asks for.
#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Asked {
    File,
    /// The path ends in "/", "." or "..".
    Directory,
}

impl Asked {
    pub const BOTH: [Self; 2] = [Self::File, Self::Directory];
}

impl Display for Asked {
    /// The command that asks for it.
    fn fmt(&self, f: &mut Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::File => "new x",
            Self::Directory => "new x/",
        })
    }
}
