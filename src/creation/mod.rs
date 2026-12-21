//! Creating paths on disk; knows nothing about the terminal.

mod bad_address;
mod create;
mod create_dir;
mod create_file;
mod created_dirs;
mod drop_missing;
mod existing;
mod fails_with;
mod general_failure;
mod get_reason;
mod harmless_name;
mod has_forbidden_characters;
mod has_long_name;
mod kind_reason;
mod link_reason;
mod make_dir;
mod make_file;
mod may_be_too_long;
mod name_reason;
mod names_directory;
mod not_utf8;
mod outcome;
mod system_reason;
mod taken_reason;
mod vague_reason;

pub use create::create;
pub use outcome::Outcome;
