use crate::command::output::escape_control_chars;
use crate::command::styles::{Styles, STYLES};

/// The message about an unknown option, with a tip on how to pass it as a path.
pub(crate) fn unexpected_option(option: &str) -> String {
    let option: String = escape_control_chars(option);
    let Styles { invalid, valid, .. } = STYLES;

    format!(
        "unexpected argument '{invalid}{option}{invalid:#}' found\n\n  {valid}tip:{valid:#} to pass '{invalid}{option}{invalid:#}' as a value, use '{valid}-- {option}{valid:#}'"
    )
}
