use crate::command::styles::{Styles, STYLES};

/// The usage line of the command `name`.
pub(crate) fn usage_line(name: &str) -> String {
    let Styles {
        heading, literal, ..
    } = STYLES;

    format!("{heading}Usage:{heading:#} {literal}{name}{literal:#} <PATH>...")
}
