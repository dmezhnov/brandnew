use std::path::{Path, PathBuf};

use super::world::World;
use crate::common::os::make_link::make_link;

/// Makes a link at one place to another, by an absolute or a relative path.
pub fn link(world: &World, place: &Path, target: &Path) {
    let up: PathBuf = place.iter().skip(1).map(|_| "..").collect();
    let target = if fastrand::bool() {
        world.top.join(target)
    } else {
        up.join(target)
    };

    make_link(&target, &world.top.join(place)).unwrap();
}
