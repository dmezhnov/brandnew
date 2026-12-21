//! The command-line side: parses the arguments and prints the result for each path.

mod cli;
mod create_paths;
mod errors;
mod help;
mod output;
mod run;
mod styles;

pub use run::run;
