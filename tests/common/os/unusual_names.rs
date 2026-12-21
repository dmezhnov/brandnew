use crate::common::paths::text::Text;

/// Names that a program could take for something else or print wrongly; not every system
/// takes all of them.
pub fn unusual_names() -> Vec<Text> {
    let plain = [
        "файл", "📄", "ü", "日本", "a b", " ", "it's", "\"", "a\\b", "$HOME", "*", "~", ".x",
        "...", "..x", "x.", "x..", ".git", "-", "--", "-x", "--help", "-V",
    ];
    let escaped = [
        ("a\ncreated b", r"a\ncreated b"),
        ("a\r\tb", r"a\r\tb"),
        ("\x1b[31mred", r"\u{1b}[31mred"),
        ("\u{7f}\u{9b}31m", r"\u{7f}\u{9b}31m"),
        ("файл\n📄", r"файл\n📄"),
    ];
    let mut names: Vec<Text> = plain.into_iter().map(Text::plain).collect();

    names.extend(escaped.map(|(raw, shown)| Text::new(raw, shown)));

    #[cfg(unix)]
    {
        use std::{ffi::OsStr, os::unix::ffi::OsStrExt};

        let not_utf8: [(&[u8], &str); 3] = [
            (b"f\xff.t", "f\u{fffd}.t"),
            (b"\xd1", "\u{fffd}"),
            (b"a\xff\nb", "a\u{fffd}\\nb"),
        ];

        names.extend(not_utf8.map(|(raw, shown)| Text::new(OsStr::from_bytes(raw), shown)));
    }

    names
}
