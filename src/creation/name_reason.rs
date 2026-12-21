use std::{
    io::ErrorKind,
    path::{Component, Path},
};

use super::fails_with::fails_with;
use super::harmless_name::harmless_name;
use crate::texts::TEXTS;

/// What is wrong with a path that the system refused as `InvalidFilename`: the name that
/// it refuses alone too, for its length or for its characters, or else the whole length.
pub(crate) fn name_reason(path: &Path) -> &'static str {
    let is_refused = |name: &Path| fails_with(name, ErrorKind::InvalidFilename);
    let refused = path.components().find_map(|component| match component {
        Component::Normal(name) if is_refused(Path::new(name)) => Some(name),
        _ => None,
    });

    match refused {
        Some(name) if is_refused(&harmless_name(name)) => TEXTS.name_too_long,
        Some(_) => TEXTS.forbidden_characters,
        None => TEXTS.path_too_long,
    }
}
