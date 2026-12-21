use std::{io, path::Path};

use super::existing::Existing;
use super::fails_with::fails_with;
use super::link_reason::link_reason;
use super::system_reason::system_reason;
use super::taken_reason::taken_reason;
use crate::texts::{fill, TEXTS};

/// Why the path could not be created: what holds its name, or which of its parents is
/// not a directory; otherwise what the error of the system means.
/// macOS shows root a directory at "file/..", so a directory is passed over when the
/// system says that a part of the path is none. DragonFly says of a new file in a
/// directory without the right to write in it that the file exists.
pub(crate) fn get_reason(path: &Path, error: &io::Error) -> String {
    if error.kind() == io::ErrorKind::AlreadyExists {
        if let Ok(existing) = Existing::at(path) {
            return taken_reason(existing);
        }
    }

    let is_wrongly_taken: bool = cfg!(target_os = "dragonfly")
        && error.kind() == io::ErrorKind::AlreadyExists
        && fails_with(path, io::ErrorKind::NotFound);
    let is_inside_other: bool = error.kind() == io::ErrorKind::NotADirectory;
    let nearest: Option<(&Path, Existing)> = path
        .ancestors()
        .filter_map(|a| Existing::at(a).ok().map(|existing| (a, existing)))
        .find(|(_, existing)| !(is_inside_other && existing.is_directory()));
    let about = |text: &str, parent: &Path| fill(text, &[("path", &parent.display().to_string())]);

    match nearest {
        Some((parent, Existing::BrokenLink)) => about(TEXTS.is_a_broken_link, parent),
        Some((parent, Existing::Link)) => link_reason(parent),
        Some((parent, existing)) if !existing.is_directory() => {
            about(TEXTS.is_not_a_directory, parent)
        }
        _ if is_wrongly_taken => TEXTS.permission_denied.into(),
        _ => system_reason(path, error),
    }
}
