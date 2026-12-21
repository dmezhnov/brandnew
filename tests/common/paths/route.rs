use std::path::{Path, PathBuf, MAIN_SEPARATOR_STR};

use super::separator::separator;
use super::text::Text;

/// A path of the command line, typed from left to right.
#[derive(Clone, Default)]
pub struct Route {
    /// The argument.
    pub typed: Text,
    /// The argument without what leads nowhere, as the reasons name it.
    pub kept: Text,
    /// Where it leads, from the top of the world.
    pub place: PathBuf,
    /// Whether nothing can exist behind the last name.
    pub is_blocked: bool,
    /// Whether it goes through a link.
    pub has_link: bool,
}

impl Route {
    /// A path that starts where the command does.
    pub fn relative(start: &Path) -> Self {
        Route {
            place: start.into(),
            ..Route::default()
        }
    }

    /// A path from the root, through the top of the world.
    pub fn absolute(top: &Path) -> Self {
        let kept = Text::plain(top.to_str().unwrap());
        let mut typed = kept.clone();

        typed.push_plain("/");
        Route {
            typed,
            kept,
            ..Route::default()
        }
    }

    /// Types a name: the path leads to it.
    pub fn name(&mut self, name: &Text) {
        self.typed.push(name);
        self.keep(name);
        self.place.push(&name.raw);
    }

    /// Types a name and goes on behind it.
    pub fn enter(&mut self, name: &Text) {
        self.name(name);
        self.typed.push_plain(separator());
    }

    /// Types "../": the path leads to the directory above.
    pub fn leave(&mut self) {
        self.typed.push_plain("../");
        self.keep(&Text::plain(".."));
        self.place.pop();
    }

    /// Types "./": only at the beginning of a path the reasons name it.
    pub fn stay(&mut self) {
        if self.typed.raw.is_empty() {
            self.kept.push_plain(".");
        }

        self.typed.push_plain("./");
    }

    /// Adds a part to the path that the reasons name.
    fn keep(&mut self, part: &Text) {
        if !self.kept.raw.is_empty() {
            self.kept.push_plain(MAIN_SEPARATOR_STR);
        }

        self.kept.push(part);
    }
}
