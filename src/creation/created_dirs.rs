use std::{
    fs, io,
    path::{Path, PathBuf},
};

/// The directories made for one path, parents first. Dropping it removes them
/// again, unless `keep` was called: a path that fails leaves nothing behind.
#[derive(Default)]
pub(crate) struct CreatedDirs(Vec<PathBuf>);

impl CreatedDirs {
    /// `fs::create_dir_all`, recording each directory this call itself created.
    pub(crate) fn create_all(&mut self, dir: &Path) -> io::Result<()> {
        let mut missing: Vec<&Path> = Vec::new();

        for ancestor in dir
            .components()
            .as_path()
            .ancestors()
            .filter(|a| !a.as_os_str().is_empty())
        {
            match self.create_one(ancestor) {
                Ok(()) => break,
                Err(e) if e.kind() == io::ErrorKind::NotFound => missing.push(ancestor),
                Err(e) => return Err(e),
            }
        }

        missing
            .into_iter()
            .rev()
            .try_for_each(|d| self.create_one(d))
    }

    /// An existing directory is fine, but is not recorded.
    fn create_one(&mut self, dir: &Path) -> io::Result<()> {
        match fs::create_dir(dir) {
            Ok(()) => self.0.push(dir.to_path_buf()),
            Err(_) if dir.is_dir() => {}
            Err(e) => return Err(e),
        }

        Ok(())
    }

    /// Leaves the created directories in place.
    pub(crate) fn keep(mut self) {
        self.0.clear();
    }
}

impl Drop for CreatedDirs {
    /// Removes the recorded directories, deepest first; one that is not empty stays.
    fn drop(&mut self) {
        for dir in self.0.iter().rev() {
            let _ = fs::remove_dir(dir);
        }
    }
}
