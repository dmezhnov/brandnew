use super::detour::detour;
use super::route::Route;
use super::world::World;

/// Goes on through this many missing names: the parents the command has to create.
pub fn pass_missing(world: &mut World, route: &mut Route, count: usize) {
    for _ in 0..count {
        let name = world.name();

        route.enter(&name);
        detour(world, route);
    }
}
