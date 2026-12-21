use std::{
    io,
    process::{Command, Output},
};

use super::retry_killed::retry_killed;

/// Runs a command and waits for it.
pub fn run_command(command: &mut Command) -> io::Result<Output> {
    let output = command.output()?;

    retry_killed(command, output)
}
