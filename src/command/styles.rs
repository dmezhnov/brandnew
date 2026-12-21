use anstyle::{AnsiColor, Style};

pub(crate) struct Styles {
    pub(crate) failure: Style,
    pub(crate) heading: Style,
    pub(crate) invalid: Style,
    pub(crate) literal: Style,
    pub(crate) valid: Style,
}

/// The colors and styles of help and errors.
pub(crate) const STYLES: Styles = Styles {
    failure: AnsiColor::Red.on_default().bold(),
    heading: Style::new().bold().underline(),
    invalid: AnsiColor::Yellow.on_default(),
    literal: Style::new().bold(),
    valid: AnsiColor::Green.on_default(),
};
