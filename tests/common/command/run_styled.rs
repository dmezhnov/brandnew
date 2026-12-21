use std::process::Output;

use super::run_command::run_command;
use crate::common::files::sandbox::Sandbox;

/// Runs the command with one argument and only this one of the variables that control
/// colors.
pub fn run_styled(s: &Sandbox, arg: &str, variable: &str) -> Output {
    run_command(
        s.command()
            .arg(arg)
            .env_remove("NO_COLOR")
            .env_remove("CLICOLOR_FORCE")
            .env(variable, "1"),
    )
    .unwrap()
}
