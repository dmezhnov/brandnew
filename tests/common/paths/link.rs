use std::path::{Path, PathBuf};

use super::world::World;
use crate::common::os::make_link::make_link;
use crate::common::os::system::SYSTEM;

/// Makes a link at one place to another, by an absolute or a relative path. Where links
/// count for the length of a path, a relative link to itself is too long for some paths
/// and not for others, so it is absolute there.
pub fn link(world: &World, place: &Path, target: &Path) {
    let up: PathBuf = place.iter().skip(1).map(|_| "..").collect();
    let target = if fastrand::bool() || (place == target && SYSTEM.counts_links) {
        world.top.join(target)
    } else {
        up.join(target)
    };

    make_link(&target, &world.top.join(place)).unwrap();
}
