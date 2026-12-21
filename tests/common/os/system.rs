use std::sync::LazyLock;

use super::are_dots_text::are_dots_text;
use super::counts_links::counts_links;
use super::find_kinds::find_kinds;
use super::keeps_name::keeps_name;
use super::largest::largest;
use super::path_of::path_of;
use super::refusal::refusal;
use super::unusual_names::unusual_names;
use crate::common::files::temp_dir::TempDir;
use crate::common::paths::kind::Kind;
use crate::common::paths::text::Text;

/// What the system of the tests can do with paths, asked through std.
pub struct System {
    /// The most bytes of a name.
    pub longest_name: usize,
    /// The most bytes of a path, or `MOST_PATH` if it takes even that.
    pub longest_path: usize,
    /// What can hold a name.
    pub kinds: Vec<Kind>,
    /// Unusual names it takes.
    pub names: Vec<Text>,
    /// Unusual names it refuses, with the reason.
    pub refused_names: Vec<(Text, String)>,
    /// Whether it resolves "." and ".." without a look at what has the name before them.
    pub dots_are_text: bool,
    /// Whether a path through a link may be too long although it is not itself.
    pub counts_links: bool,
}

pub static SYSTEM: LazyLock<System> = LazyLock::new(System::ask);

impl System {
    /// The longest path that is tried. Windows takes any that fits into a command line;
    /// Wine takes about 4,000 bytes, but cannot list a directory with so long a path.
    pub const MOST_PATH: usize = if cfg!(windows) { 3_000 } else { 8_000 };

    /// Asks everything.
    fn ask() -> Self {
        let dir = TempDir::new();
        let len = dir.0.as_os_str().len();
        let mut names = Vec::new();
        let mut refused_names = Vec::new();

        for name in unusual_names() {
            match keeps_name(&name) {
                Ok(true) => names.push(name),
                Ok(false) => {}
                Err(reason) => refused_names.push((name, reason)),
            }
        }

        let longest_path = largest(len.saturating_add(2), Self::MOST_PATH, |n| {
            refusal(&path_of(&dir.0, n)).is_none()
        });

        System {
            longest_name: largest(1, 1_024, |n| refusal(&dir.0.join("n".repeat(n))).is_none()),
            longest_path,
            kinds: find_kinds(),
            names,
            refused_names,
            dots_are_text: are_dots_text(),
            counts_links: counts_links(longest_path),
        }
    }
}
