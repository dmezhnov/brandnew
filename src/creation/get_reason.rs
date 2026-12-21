use std::{io, path::Path};

use super::existing::Existing;

/// Why the path could not be created: what holds its name, or which of its parents is
/// not a directory; otherwise the error of the system.
pub(crate) fn get_reason(path: &Path, error: &io::Error) -> String {
    if error.kind() == io::ErrorKind::AlreadyExists {
        if let Ok(existing) = Existing::at(path) {
            return format!("already exists as {existing}");
        }
    }

    let nearest: Option<(&Path, Existing)> = path
        .ancestors()
        .find_map(|a| Existing::at(a).ok().map(|existing| (a, existing)));

    match nearest {
        Some((parent, Existing::BrokenLink)) => format!("{} is a broken link", parent.display()),
        Some((parent, existing)) if !existing.is_directory() && existing != Existing::Link => {
            format!("{} is not a directory", parent.display())
        }
        _ => error.to_string(),
    }
}
