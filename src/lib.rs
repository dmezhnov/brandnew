//! `new` / `brandnew`: create new files and directories in one command.
//!
//! A path ending in `/` is a directory, any other path is an empty file.
//! Missing parent directories are created silently.

use std::ffi::{OsStr, OsString};
use std::fs::{self, OpenOptions};
use std::io::{self, Write};
use std::path::Path;
use std::process::ExitCode;

use clap::{CommandFactory, FromArgMatches, Parser};

#[derive(Parser)]
#[command(
    version,
    about = "Create new files and directories. A path ending in '/' is a directory, any other path an empty file; missing parent directories are created.",
    arg_required_else_help = true
)]
struct Cli {
    /// Paths to create, e.g. notes.txt src/lib/ a/b/c.md
    #[arg(value_name = "PATH", required = true)]
    paths: Vec<OsString>,
}

/// What happened to one path given on the command line.
#[derive(Debug, PartialEq, Eq)]
pub enum Outcome {
    Created,
    /// The directory already existed: reported, not an error.
    Exists,
    Failed(String),
}

/// Entry point shared by both binaries; `name` is the command name shown in help.
pub fn main(name: &'static str) -> ExitCode {
    let matches = Cli::command().name(name).bin_name(name).get_matches();
    let cli = match Cli::from_arg_matches(&matches) {
        Ok(cli) => cli,
        Err(e) => e.exit(),
    };
    let ok = report_all(
        &cli.paths,
        &mut io::stdout().lock(),
        &mut io::stderr().lock(),
    );
    if ok {
        ExitCode::SUCCESS
    } else {
        ExitCode::FAILURE
    }
}

/// Creates every path and prints one line per path; returns false if any failed.
fn report_all(paths: &[OsString], out: &mut impl Write, err: &mut impl Write) -> bool {
    let mut ok = true;
    for raw in paths {
        let shown = raw.to_string_lossy();
        // A closed stdout/stderr must not abort the remaining paths.
        let _ = match create(raw) {
            Outcome::Created => writeln!(out, "created {shown}"),
            Outcome::Exists => writeln!(out, "exists  {shown}"),
            Outcome::Failed(reason) => {
                ok = false;
                writeln!(err, "error: {shown}: {reason}")
            }
        };
    }
    ok
}

/// Creates one path: a directory when it ends in '/', otherwise an empty file.
pub fn create(raw: &OsStr) -> Outcome {
    if raw.is_empty() {
        return Outcome::Failed("empty path".into());
    }
    let path = Path::new(raw);
    if raw.as_encoded_bytes().ends_with(b"/") {
        create_dir(path)
    } else {
        create_file(path)
    }
}

fn create_dir(path: &Path) -> Outcome {
    match fs::symlink_metadata(path) {
        Ok(_) if path.is_dir() => return Outcome::Exists,
        Ok(_) => return Outcome::Failed("exists and is not a directory".into()),
        Err(e) if e.kind() == io::ErrorKind::NotFound => {}
        Err(e) => return Outcome::Failed(e.to_string()),
    }
    match fs::create_dir_all(path) {
        Ok(()) => Outcome::Created,
        Err(e) => Outcome::Failed(e.to_string()),
    }
}

fn create_file(path: &Path) -> Outcome {
    match fs::symlink_metadata(path) {
        Ok(meta) if meta.is_dir() => return Outcome::Failed("is an existing directory".into()),
        Ok(_) => return Outcome::Failed("file already exists".into()),
        Err(e) if e.kind() == io::ErrorKind::NotFound => {}
        Err(e) => return Outcome::Failed(e.to_string()),
    }
    if let Some(parent) = path.parent().filter(|p| !p.as_os_str().is_empty()) {
        if let Err(e) = fs::create_dir_all(parent) {
            return Outcome::Failed(e.to_string());
        }
    }
    // create_new: never truncates a file that appeared since the check above.
    match OpenOptions::new().write(true).create_new(true).open(path) {
        Ok(_) => Outcome::Created,
        Err(e) if e.kind() == io::ErrorKind::AlreadyExists => {
            Outcome::Failed("file already exists".into())
        }
        Err(e) => Outcome::Failed(e.to_string()),
    }
}
