use std::{
    env,
    path::Path,
    process::{Command, Output},
};

use proptest::prelude::*;

use super::arg::Arg;
use super::check_output::check_output;
use super::reference::reference;
use super::shape::shape;
use super::twins::Twins;
use crate::common::command::run_command::run_command;
use crate::common::files::entries::entries;

/// The property for one run of the command `bin`: its output and what it leaves on the
/// disk are those of the reference, and nothing appears outside the sandbox.
pub fn check_run(bin: &Path, args: &[Arg]) -> Result<(), TestCaseError> {
    let twins = Twins::new();
    let texts: Vec<String> = args.iter().map(|a| a.text(&twins.real)).collect();
    let len: usize = texts.iter().map(|t| t.len().saturating_add(3)).sum();

    // Windows allows 32,767 characters; Wine starts a command with more, but cuts them off.
    if cfg!(windows) && len.saturating_add(bin.as_os_str().len()) > 32_700 {
        return Ok(());
    }

    let cwd = Twins::current_dir(&twins.real);
    // Fuchsia: std ignores current_dir; a program starts in $PWD.
    let started: Result<Output, _> = run_command(
        Command::new(bin)
            .args(&texts)
            .current_dir(&cwd)
            .env("PWD", &cwd),
    );
    let output = match started {
        Ok(output) => output,
        // Longer command lines are refused by some systems.
        Err(_) if len > 30_000 => return Ok(()),
        Err(e) => return Err(TestCaseError::fail(format!("not started: {e}"))),
    };
    let back = env::current_dir().unwrap();

    env::set_current_dir(Twins::current_dir(&twins.reference)).unwrap();

    let words: Vec<&str> = args
        .iter()
        .map(|a| reference(&a.text(&twins.reference)))
        .collect();

    env::set_current_dir(back).unwrap();
    check_output(&output, &texts, &words)?;
    prop_assert!(
        shape(&twins.real) == shape(&twins.reference),
        "the directory trees differ"
    );
    prop_assert_eq!(entries(&twins.outer), ["real", "twin"]);
    Ok(())
}
