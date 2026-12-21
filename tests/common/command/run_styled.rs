use std::process::Output;

use super::new::NEW;
use crate::common::files::sandbox::Sandbox;

/// Runs `new` with one argument and only this one of the variables that control colors.
pub fn run_styled(arg: &str, variable: &str) -> Output {
    Sandbox::new()
        .command(NEW)
        .arg(arg)
        .env_remove("NO_COLOR")
        .env_remove("CLICOLOR_FORCE")
        .env(variable, "1")
        .output()
        .unwrap()
}
