//! Runs a program of the tests as another user, in the guests of CI, where root starts
//! everything: run_as <uid> <program> [args...]. The user needs no account. It gets a
//! temporary directory of its own, and the tests learn whether it is root.

use std::error::Error;

/// Becomes the program; returns only when it cannot.
#[cfg(unix)]
fn main() -> Result<(), Box<dyn Error>> {
    use std::{
        env, fs,
        os::unix::{fs::chown, process::CommandExt},
        process::Command,
    };

    let mut args = env::args_os().skip(1);
    let usage = "usage: run_as <uid> <program> [args...]";
    let uid: u32 = args.next().ok_or(usage)?.to_str().ok_or(usage)?.parse()?;
    let program = args.next().ok_or(usage)?;
    let temp = env::temp_dir().join(format!("u{uid}"));

    fs::create_dir_all(&temp)?;
    chown(&temp, Some(uid), Some(uid))?;
    Err(Command::new(program)
        .args(args)
        .uid(uid)
        .gid(uid)
        .env("TMPDIR", temp)
        .env("BRANDNEW_TESTS_AS_ROOT", (uid == 0).to_string())
        .exec()
        .into())
}

/// Only Unix has such users.
#[cfg(not(unix))]
fn main() -> Result<(), Box<dyn Error>> {
    Err("run_as works only on Unix".into())
}
