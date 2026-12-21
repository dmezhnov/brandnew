use super::not_utf8::NOT_UTF8;
use super::unusual_names::unusual_names;
use crate::common::paths::kind::Kind;
use crate::common::paths::text::Text;

/// What a system can do with paths.
pub struct System {
    /// The most bytes of a name.
    pub longest_name: usize,
    /// The most bytes of a path; where it takes longer ones, the most that are tested.
    pub longest_path: usize,
    pub takes_longer_paths: bool,
    /// What can hold a name.
    pub kinds: &'static [Kind],
    /// Unusual names it refuses, as the commands print them.
    pub refused_names: &'static [&'static str],
    /// Unusual names it takes for a path or lists differently than they were typed.
    pub changed_names: &'static [&'static str],
    /// Whether it resolves "." and ".." without a look at what has the name before them.
    pub dots_are_text: bool,
    /// Whether the target of a link in the middle of a path counts for its length.
    pub counts_links: bool,
    /// Whether a directory can be closed for writing and searching, to all but root.
    pub has_rights: bool,
}

impl System {
    /// Unusual names it takes.
    pub fn names(&self) -> Vec<Text> {
        let is_usable = |name: &Text| {
            ![self.refused_names, self.changed_names]
                .iter()
                .any(|names| names.contains(&name.shown.as_str()))
        };

        unusual_names().into_iter().filter(is_usable).collect()
    }

    /// Unusual names it refuses.
    pub fn refused(&self) -> Vec<Text> {
        unusual_names()
            .into_iter()
            .filter(|name| self.refused_names.contains(&name.shown.as_str()))
            .collect()
    }
}

/// What the system of the tests can do, known beforehand; one without a row does not
/// compile.
pub const SYSTEM: System = if cfg!(any(target_os = "linux", target_os = "android")) {
    System {
        longest_name: 255,
        longest_path: 4_095,
        takes_longer_paths: false,
        kinds: &Kind::ALL,
        refused_names: &[],
        changed_names: &[],
        dots_are_text: false,
        counts_links: false,
        has_rights: true,
    }
} else if cfg!(target_os = "macos") {
    System {
        longest_name: 255,
        longest_path: 1_023,
        takes_longer_paths: false,
        kinds: &Kind::ALL,
        refused_names: &NOT_UTF8,
        changed_names: &[],
        dots_are_text: false,
        counts_links: true,
        has_rights: true,
    }
} else if cfg!(any(
    target_os = "freebsd",
    target_os = "netbsd",
    target_os = "openbsd",
    target_os = "dragonfly",
    target_os = "illumos",
    target_os = "solaris",
)) {
    System {
        longest_name: 255,
        longest_path: 1_023,
        takes_longer_paths: false,
        kinds: &Kind::ALL,
        refused_names: &[],
        changed_names: &[],
        dots_are_text: false,
        counts_links: true,
        has_rights: true,
    }
} else if cfg!(windows) {
    System {
        longest_name: 255,
        longest_path: 3_000,
        takes_longer_paths: true,
        kinds: &[Kind::Directory, Kind::File],
        refused_names: &[
            "\"",
            "*",
            r"a\ncreated b",
            r"a\r\tb",
            r"\u{1b}[31mred",
            r"файл\n📄",
        ],
        changed_names: &[" ", r"a\b", "...", "x.", "x.."],
        dots_are_text: true,
        counts_links: false,
        has_rights: false,
    }
} else if cfg!(target_os = "cygwin") {
    System {
        longest_name: 255,
        longest_path: 8_000,
        takes_longer_paths: true,
        kinds: &Kind::ALL,
        refused_names: &[],
        changed_names: &[r"a\b", NOT_UTF8[0], NOT_UTF8[1], NOT_UTF8[2]],
        dots_are_text: false,
        counts_links: false,
        has_rights: false,
    }
} else if cfg!(target_os = "fuchsia") {
    System {
        longest_name: 255,
        longest_path: 4_095,
        takes_longer_paths: false,
        kinds: &[Kind::Directory, Kind::File],
        refused_names: &NOT_UTF8,
        changed_names: &[],
        dots_are_text: true,
        counts_links: false,
        has_rights: false,
    }
} else if cfg!(target_os = "redox") {
    System {
        longest_name: 252,
        longest_path: 4_096,
        takes_longer_paths: false,
        kinds: &[Kind::Directory, Kind::File],
        refused_names: &NOT_UTF8,
        changed_names: &[r"a\ncreated b", r"файл\n📄"],
        dots_are_text: true,
        counts_links: false,
        has_rights: true,
    }
} else {
    panic!("tests/common/os/system.rs has no row for this system")
};
