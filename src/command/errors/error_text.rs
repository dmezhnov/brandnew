use lexopt::Error;

use super::error_reason::error_reason;
use crate::command::help::usage_line;
use crate::command::styles::{Styles, STYLES};
use crate::texts::{fill, TEXTS};

/// The full text of a usage error: the reason, the usage line and a pointer to
/// `--help`.
pub(crate) fn error_text(name: &str, error: &Error) -> String {
    let reason: String = error_reason(error);
    let usage: String = usage_line(name);
    let Styles {
        failure, literal, ..
    } = STYLES;
    let label: &str = TEXTS.error;
    let help: String = format!("{literal}--help{literal:#}");
    let more: String = fill(TEXTS.more_information, &[("help", &help)]);

    format!("{failure}{label}{failure:#} {reason}\n\n{usage}\n\n{more}\n")
}
