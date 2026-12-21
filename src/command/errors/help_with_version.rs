use lexopt::Error;

use crate::command::styles::{Styles, STYLES};

/// The error for `--help` and `--version` given together.
pub(crate) fn help_with_version() -> Error {
    let Styles { invalid, .. } = STYLES;

    format!(
        "the argument '{invalid}--version{invalid:#}' cannot be used with '{invalid}--help{invalid:#}'"
    )
    .into()
}
