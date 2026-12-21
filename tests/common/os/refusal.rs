use std::{
    fs::{self, File},
    io,
    path::Path,
};

/// The error of the system when std creates a file, with its parents if they are missing;
/// nothing if it is created.
pub fn refusal(path: &Path) -> Option<io::ErrorKind> {
    File::create_new(path)
        .or_else(|e| match e.kind() {
            io::ErrorKind::NotFound => {
                fs::create_dir_all(path.parent().unwrap()).and_then(|()| File::create_new(path))
            }
            _ => Err(e),
        })
        .err()
        .map(|e| e.kind())
}
