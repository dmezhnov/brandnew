use super::existing::Existing;
use crate::texts::{fill, TEXTS};

/// The reason for a name that something else has.
pub(crate) fn taken_reason(existing: Existing) -> String {
    fill(TEXTS.already_exists_as, &[("kind", existing.name())])
}
