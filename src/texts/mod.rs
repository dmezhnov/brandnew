//! Every text the commands print, one file per language. A name in braces, like `{path}`,
//! stands for a value and may move within its text.

mod en;
mod fill;
mod messages;

pub(crate) use en::EN as TEXTS;
pub(crate) use fill::fill;
pub(crate) use messages::Messages;
