use std::fs;

use super::make_link::make_link;
use super::path_of::path_of;
use super::refusal::refusal;
use crate::common::files::temp_dir::TempDir;

/// Whether the target of a link in the middle of a path counts for the length of the
/// path, as on BSD, macOS and Solaris.
pub fn counts_links(longest_path: usize) -> bool {
    let dir = TempDir::new();
    let target = path_of(&dir.0, longest_path.saturating_sub(60));
    let link = dir.0.join("link");

    fs::create_dir_all(&target).unwrap();
    make_link(&target, &link).is_ok() && refusal(&link.join("n".repeat(100))).is_some()
}
