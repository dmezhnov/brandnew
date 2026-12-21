use std::{
    env, fs,
    path::PathBuf,
    process::{self, Command, Output},
    sync::atomic::{AtomicUsize, Ordering},
};

use super::entries::entries;
use crate::common::command::binary::binary;
use crate::common::command::run_command::run_command;

/// A fresh empty directory, removed when dropped.
pub struct Sandbox(PathBuf);

impl Sandbox {
    /// Makes the directory in the system's temporary directory, under a name of its own.
    pub fn new() -> Self {
        static COUNTER: AtomicUsize = AtomicUsize::new(0);
        let n = COUNTER.fetch_add(1, Ordering::SeqCst);
        let dir = env::temp_dir().join(format!("brandnew-test-{}-{n}", process::id()));

        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        Sandbox(dir)
    }

    /// The path of `rel` inside the sandbox.
    pub fn path(&self, rel: &str) -> PathBuf {
        self.0.join(rel)
    }

    /// The names of everything directly inside.
    pub fn entries(&self) -> Vec<String> {
        entries(&self.0)
    }

    /// Runs the command `bin` with these arguments in the sandbox and waits for it.
    pub fn run(&self, bin: &str, args: &[&str]) -> Output {
        run_command(self.command(bin).args(args)).unwrap()
    }

    /// The command `bin`, started in the sandbox.
    pub fn command(&self, bin: &str) -> Command {
        let mut command = Command::new(binary(bin));

        // Fuchsia: std ignores current_dir; a program starts in $PWD.
        command.current_dir(&self.0).env("PWD", &self.0);
        command
    }
}

impl Drop for Sandbox {
    /// Removes the directory with everything in it.
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}
