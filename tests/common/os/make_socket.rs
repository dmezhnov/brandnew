use std::{io, path::Path};

/// Makes a socket: neither a file nor a directory. The system takes only a short path for
/// it, so it is made as `dir`/socket and moved.
#[cfg(unix)]
pub fn make_socket(dir: &Path, at: &Path) -> io::Result<()> {
    use std::{fs, os::unix::net::UnixListener};

    let short = dir.join("socket");

    UnixListener::bind(&short)?;
    fs::rename(short, at)
}

/// Only Unix has them among the files.
#[cfg(not(unix))]
pub fn make_socket(_dir: &Path, _at: &Path) -> io::Result<()> {
    Err(io::ErrorKind::Unsupported.into())
}
