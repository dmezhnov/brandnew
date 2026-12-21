//! Usage errors: their messages and exit code.

mod error_reason;
mod error_text;
mod help_with_version;
mod unexpected_option;
mod unexpected_value;
mod usage_error;

pub(crate) use error_text::error_text;
pub(crate) use help_with_version::help_with_version;
pub(crate) use usage_error::USAGE_ERROR;
