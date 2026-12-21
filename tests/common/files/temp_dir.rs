use std::{
    env, fs, io,
    path::PathBuf,
    process,
    sync::atomic::{AtomicUsize, Ordering},
};

/// A fresh empty directory, removed with everything in it when dropped.
pub struct TempDir(pub PathBuf);

impl TempDir {
    /// Makes it in the system's temporary directory, under a name that nothing has: a
    /// directory that an earlier run could not remove is left alone.
    pub fn new() -> Self {
        static COUNTER: AtomicUsize = AtomicUsize::new(0);

        loop {
            let n = COUNTER.fetch_add(1, Ordering::SeqCst);
            let dir = env::temp_dir().join(format!("brandnew-test-{}-{n}", process::id()));

            match fs::create_dir(&dir) {
                Ok(()) => return TempDir(dir),
                Err(e) if e.kind() == io::ErrorKind::AlreadyExists => {}
                Err(e) => panic!("{}: {e}", dir.display()),
            }
        }
    }
}

impl Drop for TempDir {
    /// Removes the directory with everything in it.
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}
