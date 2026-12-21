use std::{fs, io};

/// The path the command must create for `text`: without "//", "/" and "/." at the
/// end, "." in the middle and every "name/.." whose name does not exist or is too long.
pub fn drop_missing(text: &str) -> String {
    let mut kept: Vec<&str> = Vec::new();
    let is_missing = |kept: &[&str]| {
        let fails_with = |path: &str, kind: io::ErrorKind| {
            fs::symlink_metadata(path).is_err_and(|e| e.kind() == kind)
        };

        kept.last().is_some_and(|name| {
            !["", ".", ".."].contains(name)
                && (fails_with(&kept.join("/"), io::ErrorKind::NotFound)
                    || fails_with(name, io::ErrorKind::InvalidFilename))
        })
    };

    for (i, part) in text.split('/').enumerate() {
        if i > 0 && ["", "."].contains(&part) {
            continue;
        } else if part == ".." && is_missing(&kept) {
            kept.pop();
        } else {
            kept.push(part);
        }
    }

    if kept.is_empty() {
        kept.push(".");
    }

    if kept == [""] {
        "/".to_string()
    } else {
        kept.join("/")
    }
}
