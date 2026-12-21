use std::ffi::OsString;

use lexopt::{
    prelude::{Long, Short, Value},
    Error, Parser,
};

use super::errors::help_with_version;

pub(crate) enum Cli {
    Help,
    Version,
    NoPaths,
    Create(Vec<OsString>),
}

impl Cli {
    /// Reads all arguments and decides what to do. An unknown option, or help together
    /// with version, is an error wherever it stands.
    pub(crate) fn parse(mut parser: Parser) -> Result<Self, Error> {
        let mut help: bool = false;
        let mut version: bool = false;
        let mut paths: Vec<OsString> = Vec::new();

        while let Some(arg) = parser.next()? {
            match arg {
                Short('h') | Long("help") => help = true,
                Short('v' | 'V') | Long("version") => version = true,
                Value(path) => paths.push(path),
                Short(_) | Long(_) => return Err(arg.unexpected()),
            }
        }

        match (help, version) {
            (true, true) => Err(help_with_version()),
            (true, false) => Ok(Self::Help),
            (false, true) => Ok(Self::Version),
            (false, false) if paths.is_empty() => Ok(Self::NoPaths),
            (false, false) => Ok(Self::Create(paths)),
        }
    }
}
