use lexopt::Error;

use crate::command::styles::{Styles, STYLES};
use crate::texts::{fill, TEXTS};

/// The error for `--help` and `--version` given together.
pub(crate) fn help_with_version() -> Error {
    let Styles { invalid, .. } = STYLES;
    let help: String = format!("{invalid}--help{invalid:#}");
    let version: String = format!("{invalid}--version{invalid:#}");

    fill(
        TEXTS.help_with_version,
        &[("help", &help), ("version", &version)],
    )
    .into()
}
