/// Whether the name has characters that Windows and its disks do not take.
pub(crate) fn has_forbidden_characters(name: &str) -> bool {
    name.chars()
        .any(|c| c.is_control() || r#""*:<>?\|"#.contains(c))
}
