use std::path::Path;

use super::start::Start;

/// One path of the command line, independent of the place of the sandbox.
#[derive(Clone, Debug)]
pub struct Arg {
    pub start: Start,
    pub parts: Vec<String>,
    /// The length in bytes the path is padded to with names of `pad` bytes.
    pub len: Option<usize>,
    pub pad: usize,
    /// Whether the path ends in "/".
    pub is_dir: bool,
}

impl Arg {
    /// The path as it is typed.
    pub fn text(&self, sandbox: &Path) -> String {
        let mut text = match self.start {
            Start::Root => return "/".to_string(),
            Start::Sandbox => format!("{}/", sandbox.to_str().unwrap()),
            Start::Current => String::new(),
        };

        text.push_str(&self.parts.join("/"));

        if let Some(len) = self.len {
            self.pad_to(&mut text, len);
        }

        if self.is_dir && !text.ends_with('/') {
            text.push('/');
        }

        text
    }

    /// Appends names until the text is `len` bytes long. At most about 60 levels below
    /// the usual limits: removing a tree keeps a file open for each of its levels.
    fn pad_to(&self, text: &mut String, len: usize) {
        let pad = self.pad.max(len.div_ceil(60)).min(255);

        while text.len() < len {
            if text.ends_with('/') {
                text.push_str(&"p".repeat(pad.min(len.saturating_sub(text.len()))));
            } else {
                text.push('/');
            }
        }

        if self.is_dir && text.ends_with('p') {
            text.pop();
        }
    }
}
