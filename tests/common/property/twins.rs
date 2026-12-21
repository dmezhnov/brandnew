use std::{
    env, fs,
    path::{Path, PathBuf},
    process,
    sync::atomic::{AtomicUsize, Ordering},
};

use super::current_dir::CURRENT_DIR;

/// Two equal sandboxes in a directory of their own, with paths of the same length:
/// one for the command, one for the reference. Removed when dropped.
pub struct Twins {
    pub outer: PathBuf,
    pub real: PathBuf,
    pub reference: PathBuf,
}

impl Twins {
    /// Makes both with the current directory of the commands inside.
    pub fn new() -> Self {
        static COUNTER: AtomicUsize = AtomicUsize::new(0);
        let n = COUNTER.fetch_add(1, Ordering::SeqCst);
        let outer = env::temp_dir().join(format!("brandnew-prop-{}-{n}", process::id()));
        let twins = Twins {
            real: outer.join("real"),
            reference: outer.join("twin"),
            outer,
        };

        let _ = fs::remove_dir_all(&twins.outer);

        for sandbox in [&twins.real, &twins.reference] {
            fs::create_dir_all(Self::current_dir(sandbox)).unwrap();
        }

        twins
    }

    /// The directory inside a sandbox that relative paths start from.
    pub fn current_dir(sandbox: &Path) -> PathBuf {
        sandbox.join(CURRENT_DIR.iter().collect::<PathBuf>())
    }
}

impl Drop for Twins {
    /// Removes both sandboxes.
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.outer);
    }
}
