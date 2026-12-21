use std::path::Path;

use super::route::Route;
use super::text::Text;
use super::wander::wander;
use super::world::World;
use crate::common::os::system::SYSTEM;

/// A way through missing names and the last name behind it, together an absolute path of
/// `len` bytes, not counting what leads nowhere. The place it leads to is no longer than
/// that, or the test could not look at it. Where dots are text, the path has none: the
/// system measures what is left without them. Where links count, it has no link.
pub fn long_way(world: &mut World, len: usize) -> (Route, Text) {
    let longest = SYSTEM.longest_name;
    let usual = fastrand::usize(longest.div_euclid(2)..=longest);
    let mut route = loop {
        let start = Route::absolute(&world.top);
        let route = wander(world, start);
        let path = world.top.join(&route.place);

        let is_fit = if SYSTEM.dots_are_text {
            path == Path::new(&route.kept.raw)
        } else {
            path.as_os_str().len() <= route.kept.raw.len()
        };

        if is_fit && !(route.has_link && SYSTEM.counts_links) {
            break route;
        }
    };

    loop {
        let left = len.saturating_sub(route.kept.raw.len()).saturating_sub(1);

        if left <= longest {
            return (route, world.name_of(left));
        }

        let name = world.name_of(usual.min(left.saturating_sub(10)));

        route.enter(&name);
    }
}
