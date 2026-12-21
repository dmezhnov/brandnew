use crate::command::output::escape_control_chars;
use crate::command::styles::{Styles, STYLES};
use crate::texts::{fill, TEXTS};

/// The message about an unknown option, with a tip on how to pass it as a path.
pub(crate) fn unexpected_option(option: &str) -> String {
    let option: String = escape_control_chars(option);
    let Styles { invalid, valid, .. } = STYLES;
    let escaped: String = format!("{valid}-- {option}{valid:#}");
    let option: String = format!("{invalid}{option}{invalid:#}");
    let values = [("option", option.as_str()), ("escaped", escaped.as_str())];
    let problem: String = fill(TEXTS.unexpected_option, &values);
    let label: &str = TEXTS.tip;
    let tip: String = fill(TEXTS.option_as_path, &values);

    format!("{problem}\n\n  {valid}{label}{valid:#} {tip}")
}
