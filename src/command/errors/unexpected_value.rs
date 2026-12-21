use std::ffi::OsStr;

use crate::command::output::escape_control_chars;
use crate::command::styles::{Styles, STYLES};
use crate::texts::{fill, TEXTS};

/// The message about a value given to a flag that takes none, like `--help=x`.
pub(crate) fn unexpected_value(option: &str, value: &OsStr) -> String {
    let value: String = escape_control_chars(&value.to_string_lossy());
    let Styles {
        invalid, literal, ..
    } = STYLES;
    let option: String = format!("{literal}{option}{literal:#}");
    let value: String = format!("{invalid}{value}{invalid:#}");

    fill(
        TEXTS.unexpected_value,
        &[("option", &option), ("value", &value)],
    )
}
