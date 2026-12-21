use std::{
    ffi::OsStr,
    path::PathBuf,
    process::{Command, Output},
    thread,
};

use super::entries::entries;
use super::temp_dir::TempDir;
use crate::common::command::binary::binary;
use crate::common::command::run_command::run_command;

/// A fresh empty directory to run the command `name` in, removed when dropped.
pub struct Sandbox {
    pub name: &'static str,
    /// Where the command starts.
    pub start: PathBuf,
    dir: TempDir,
}

impl Sandbox {
    /// Makes the directory; the command starts in it.
    pub(super) fn new(name: &'static str) -> Self {
        let dir = TempDir::new();

        Sandbox {
            name,
            start: dir.0.clone(),
            dir,
        }
    }

    /// The names of everything directly inside.
    pub fn entries(&self) -> Vec<String> {
        entries(&self.dir.0)
    }

    /// Runs the command with these arguments and waits for it.
    pub fn run(&self, args: &[impl AsRef<OsStr>]) -> Output {
        run_command(self.command().args(args)).unwrap()
    }

    /// The command, started where it should.
    pub fn command(&self) -> Command {
        let mut command = Command::new(binary(self.name));

        // Fuchsia: std ignores current_dir; a program starts in $PWD.
        command.current_dir(&self.start).env("PWD", &self.start);
        command
    }
}

impl Drop for Sandbox {
    /// Names the command in the output of a test that fails with it.
    fn drop(&mut self) {
        if thread::panicking() {
            println!("command: {}", self.name);
        }
    }
}
