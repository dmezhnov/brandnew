use std::ffi::OsString;

/// A piece of the command line, and how the commands print it.
#[derive(Clone, Default)]
pub struct Text {
    pub raw: OsString,
    pub shown: String,
}

impl Text {
    /// Text that is not printed as it is typed.
    pub fn new(raw: impl Into<OsString>, shown: &str) -> Self {
        Text {
            raw: raw.into(),
            shown: shown.into(),
        }
    }

    /// Text that is printed as it is typed.
    pub fn plain(text: &str) -> Self {
        Text::new(text, text)
    }

    /// Adds another piece.
    pub fn push(&mut self, piece: &Text) {
        self.raw.push(&piece.raw);
        self.shown.push_str(&piece.shown);
    }

    /// Adds text that is printed as it is typed.
    pub fn push_plain(&mut self, text: &str) {
        self.push(&Text::plain(text));
    }
}
