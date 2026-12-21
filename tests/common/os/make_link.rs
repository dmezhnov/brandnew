use std::{io, path::Path};

/// Makes a symbolic link, whether its target exists or not.
#[cfg(unix)]
pub fn make_link(target: &Path, at: &Path) -> io::Result<()> {
    use std::os::unix::fs::symlink;

    symlink(target, at)
}

/// Links are tested only on Unix.
#[cfg(not(unix))]
pub fn make_link(_target: &Path, _at: &Path) -> io::Result<()> {
    Err(io::ErrorKind::Unsupported.into())
}
