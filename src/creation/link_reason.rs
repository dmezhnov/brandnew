use std::{
    fs,
    io::{Error, ErrorKind},
    path::Path,
};

use super::kind_reason::kind_reason;
use super::system_reason::system_reason;
use crate::texts::{fill, TEXTS};

/// Why this link leads nowhere: it leads to itself, unless the system names another
/// reason. Stable Rust cannot name the kind of that error, so it is the one left over.
pub(crate) fn link_reason(link: &Path) -> String {
    let error: Option<Error> = fs::metadata(link).err().filter(|e| {
        matches!(
            e.kind(),
            ErrorKind::InvalidFilename | ErrorKind::InvalidInput
        ) || kind_reason(e.kind()).is_some()
    });

    match error {
        Some(e) => system_reason(link, &e),
        None => fill(
            TEXTS.leads_to_itself,
            &[("path", &link.display().to_string())],
        ),
    }
}
