use std::path::{Path, PathBuf};

/// A path of `len` bytes below `dir`, through directories with names of 199 bytes.
pub fn path_of(dir: &Path, len: usize) -> PathBuf {
    let rest = len.saturating_sub(dir.as_os_str().len());
    let first = rest.saturating_sub(2) % 200;
    let names = rest.saturating_sub(first).div_euclid(200);
    let mut path = dir.as_os_str().to_os_string();

    path.push(format!("/{}", "p".repeat(first.saturating_add(1))));
    path.push(format!("/{}", "p".repeat(199)).repeat(names));
    path.into()
}
