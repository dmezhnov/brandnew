//! Creating paths on disk; knows nothing about the terminal.

mod create;
mod create_dir;
mod create_file;
mod created_dirs;
mod drop_missing;
mod existing;
mod fails_with;
mod get_reason;
mod make_dir;
mod make_file;
mod names_directory;
mod outcome;

pub use create::create;
pub use outcome::Outcome;
