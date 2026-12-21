use std::fs::{self, File};

use super::make_socket::make_socket;
use crate::common::files::temp_dir::TempDir;

/// Whether the system takes a socket for a directory where "." or ".." follows it, so that
/// "socket/.." leads to the directory of the socket: an error of FreeBSD 13.0 and 13.1,
/// which take neither a file nor a FIFO for one. They do it only while the kernel remembers
/// the name of the socket, so it is looked up before each of several tries.
pub fn passes_sockets() -> bool {
    let dir = TempDir::new();
    let socket = dir.0.join("special");

    make_socket(&dir.0, &socket).is_ok()
        && (0..100).any(|n| {
            fs::metadata(&socket).is_ok()
                && File::create_new(socket.join(format!("../{n}"))).is_ok()
        })
}
