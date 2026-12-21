use super::directory::directory;
use super::dots::dots;
use super::dotted::dotted;
use super::empty::empty;
use super::free::free;
use super::inside::inside;
use super::locked::locked;
use super::long_name::long_name;
use super::long_path::long_path;
use super::refused_name::refused_name;
use super::root::root;
use super::taken::taken;
use crate::common::paths::category::Category;

/// Every category that needs no other path before it.
pub fn all() -> Vec<Category> {
    let mut categories = vec![root(), empty(), dots()];

    for kind in [
        free,
        directory,
        taken,
        inside,
        locked,
        long_name,
        refused_name,
        long_path,
        dotted,
    ] {
        categories.extend(kind());
    }

    categories
}
