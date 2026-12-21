use std::{
    io,
    process::{Command, Output},
};

/// Runs a command and waits for it. Fuchsia kills any program at its start when the size
/// of its arguments and environment is a few bytes around a multiple of a page, so there
/// a killed one gets a second try with a larger environment.
pub fn run_command(command: &mut Command) -> io::Result<Output> {
    const KILLED: i32 = -1028;
    let output = command.output()?;

    if cfg!(target_os = "fuchsia") && output.status.code() == Some(KILLED) {
        command.env("PADDING", "p".repeat(64)).output()
    } else {
        Ok(output)
    }
}
