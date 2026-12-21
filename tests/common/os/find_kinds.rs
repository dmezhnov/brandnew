use std::{fs, io, path::Path};

use super::follows_links::follows_links;
use super::make_link::make_link;
use super::make_socket::make_socket;
use crate::common::files::temp_dir::TempDir;
use crate::common::paths::kind::Kind;

/// What can hold a name here: some systems have no links or no sockets, or cannot follow
/// their links.
pub fn find_kinds() -> Vec<Kind> {
    let dir = TempDir::new();
    let (link, socket) = (dir.0.join("link"), dir.0.join("special"));
    let mut kinds = vec![Kind::Directory, Kind::File];
    let has_links = follows_links()
        && make_link(Path::new("link"), &link).is_ok()
        && fs::metadata(&link).is_err_and(|e| e.kind() != io::ErrorKind::NotFound);
    let has_sockets = make_socket(&dir.0, &socket).is_ok()
        && fs::symlink_metadata(&socket).is_ok_and(|m| !m.is_file() && !m.is_dir());

    if has_links {
        kinds.extend([
            Kind::LinkToDirectory,
            Kind::LinkToFile,
            Kind::BrokenLink,
            Kind::LinkToItself,
        ]);
    }

    if has_sockets {
        kinds.push(Kind::Special);
    }

    if has_links && has_sockets {
        kinds.push(Kind::LinkToSpecial);
    }

    kinds
}
