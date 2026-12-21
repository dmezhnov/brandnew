use std::path::{self, Component, Path};

/// Whether a name of the path has more than 255 bytes, the most that the disks under Wine
/// take. A path on a drive that does not exist has none: the drive is what is missing.
pub(crate) fn has_long_name(path: &Path) -> bool {
    let has_drive: bool =
        path::absolute(path).is_ok_and(|full| full.ancestors().last().is_some_and(Path::is_dir));

    has_drive
        && path
            .components()
            .any(|c| matches!(c, Component::Normal(name) if name.len() > 255))
}

#[cfg(test)]
mod tests {
    use std::path::Path;

    use super::has_long_name;

    /// Bytes of one name count, not those of the path.
    #[test]
    fn bytes_of_a_name_are_counted() {
        for (path, is_long) in [
            ("a".repeat(255), false),
            ("a".repeat(256), true),
            ("ж".repeat(127), false),
            ("ж".repeat(128), true),
            (format!("a/{}/b", "a".repeat(256)), true),
            ("a/".repeat(200), false),
        ] {
            assert_eq!(has_long_name(Path::new(&path)), is_long, "{path}");
        }
    }
}
