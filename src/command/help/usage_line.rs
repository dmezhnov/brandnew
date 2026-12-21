use crate::command::styles::{Styles, STYLES};
use crate::texts::TEXTS;

/// The usage line of the command `name`.
pub(crate) fn usage_line(name: &str) -> String {
    let Styles {
        heading, literal, ..
    } = STYLES;
    let (usage, paths) = (TEXTS.usage, TEXTS.paths);

    format!("{heading}{usage}{heading:#} {literal}{name}{literal:#} {paths}")
}
