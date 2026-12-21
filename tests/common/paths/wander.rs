use std::path::PathBuf;

use super::detour::detour;
use super::kind::Kind;
use super::link::link;
use super::put::put;
use super::route::Route;
use super::world::World;
use crate::common::os::system::SYSTEM;

/// Goes on through existing directories: down, through links and up again.
pub fn wander(world: &mut World, mut route: Route) -> Route {
    world.long_names = 2;
    detour(world, &mut route);

    for _ in 0..fastrand::choice([0, 0, 1, 1, 2, 3, 4]).unwrap() {
        let can_leave = route.place != PathBuf::new() && !(route.has_link && SYSTEM.dots_are_text);

        match fastrand::u8(..4) {
            0 if can_leave => route.leave(),
            1 if SYSTEM.kinds.contains(&Kind::LinkToDirectory) => {
                let outer = PathBuf::from(put(world, Kind::Directory, &PathBuf::new()).raw);
                let inner = outer.join(put(world, Kind::Directory, &outer).raw);
                let name = world.name();

                link(world, &route.place.join(&name.raw), &inner);
                route.enter(&name);
                route.place = inner;
                route.has_link = true;
            }
            _ => {
                let name = put(world, Kind::Directory, &route.place);

                route.enter(&name);
            }
        }

        detour(world, &mut route);
    }

    route
}
