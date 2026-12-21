use std::{io, process::ExitCode};

use lexopt::Parser;

use super::cli::Cli;
use super::create_paths::create_paths;
use super::errors::{error_text, USAGE_ERROR};
use super::help::{help_text, version_text};
use super::output::print;

/// Entry point shared by both binaries.
///
/// `name` is the command name shown in help.
pub fn run(name: &str) -> ExitCode {
    match Cli::parse(Parser::from_env()) {
        Err(e) => {
            print(anstream::stderr(), &error_text(name, &e));
            ExitCode::from(USAGE_ERROR)
        }
        Ok(Cli::Help) => {
            print(anstream::stdout(), &help_text(name));
            ExitCode::SUCCESS
        }
        Ok(Cli::Version) => {
            print(io::stdout(), version_text());
            ExitCode::SUCCESS
        }
        Ok(Cli::NoPaths) => {
            print(anstream::stderr(), &help_text(name));
            ExitCode::from(USAGE_ERROR)
        }
        Ok(Cli::Create(paths)) => {
            if create_paths(&paths, io::stdout(), io::stderr()) {
                ExitCode::SUCCESS
            } else {
                ExitCode::FAILURE
            }
        }
    }
}
