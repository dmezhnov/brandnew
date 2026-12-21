//! Creating paths on disk; knows nothing about the terminal.

mod create;
mod create_dir;
mod create_file;
mod created_dirs;
mod make_dir;
mod make_file;
mod outcome;

pub use create::create;
pub use outcome::Outcome;
