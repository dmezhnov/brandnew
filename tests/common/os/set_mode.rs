use std::{io, path::Path};

/// Sets the rights of a directory.
#[cfg(unix)]
pub fn set_mode(dir: &Path, mode: u32) -> io::Result<()> {
    use std::{fs, os::unix::fs::PermissionsExt};

    fs::set_permissions(dir, fs::Permissions::from_mode(mode))
}

/// Only Unix has such rights.
#[cfg(not(unix))]
pub fn set_mode(_dir: &Path, _mode: u32) -> io::Result<()> {
    Err(io::ErrorKind::Unsupported.into())
}
