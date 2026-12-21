use std::{fs, path::Path};

/// Whether the path is a file of zero length.
pub fn is_empty_file(p: &Path) -> bool {
    p.is_file() && fs::metadata(p).unwrap().len() == 0
}
