use lexopt::Error;

use super::unexpected_option::unexpected_option;
use super::unexpected_value::unexpected_value;

/// What is wrong with the arguments, in one message.
pub(crate) fn error_reason(error: &Error) -> String {
    match error {
        Error::UnexpectedOption(option) => unexpected_option(option),
        Error::UnexpectedValue { option, value } => unexpected_value(option, value),
        other => other.to_string(),
    }
}
