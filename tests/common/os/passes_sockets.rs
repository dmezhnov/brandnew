use std::fs::File;

use super::make_socket::make_socket;
use crate::common::files::temp_dir::TempDir;

/// Whether the system takes a socket for a directory where "." or ".." follows it, so that
/// "socket/.." leads to the directory of the socket: an error of FreeBSD 13.0 and 13.1,
/// which take neither a file nor a FIFO for one.
pub fn passes_sockets() -> bool {
    let dir = TempDir::new();

    make_socket(&dir.0, &dir.0.join("special")).is_ok()
        && File::create_new(dir.0.join("special/../new")).is_ok()
}
