use std::ffi::OsStr;

use crate::command::output::escape_control_chars;
use crate::command::styles::{Styles, STYLES};

/// The message about a value given to a flag that takes none, like `--help=x`.
pub(crate) fn unexpected_value(option: &str, value: &OsStr) -> String {
    let value: String = escape_control_chars(&value.to_string_lossy());
    let Styles {
        invalid, literal, ..
    } = STYLES;

    format!(
        "unexpected value '{invalid}{value}{invalid:#}' for '{literal}{option}{literal:#}' found; no more were expected"
    )
}
