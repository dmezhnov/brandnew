use std::{env, path::Path};

use super::visit::visit;

/// Everything below `root`, sorted: path parts, whether it is a directory.
pub fn shape(root: &Path) -> Vec<(Vec<String>, bool)> {
    let back = env::current_dir().unwrap();
    let mut found = Vec::new();

    visit(root, &[], &mut found);
    env::set_current_dir(back).unwrap();
    found
}
