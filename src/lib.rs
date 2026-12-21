//! `new` / `brandnew`: create new files and directories in one command.
//!
//! A path that ends in `/` or in the name `.` or `..` is a directory, any other path is an
//! empty file.
//! Missing parent directories are created silently; a path that fails removes the
//! ones it created.

mod command;
mod creation;
mod texts;

pub use command::run;
pub use creation::{create, Outcome};
