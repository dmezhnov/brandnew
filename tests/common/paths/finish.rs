use super::asked::Asked;
use super::detour::detour;
use super::route::Route;
use super::text::Text;
use super::world::World;

/// Types the last name and, if a directory is asked for, an end that only a directory can
/// have.
pub fn finish(world: &mut World, route: &mut Route, name: &Text, asked: Asked) {
    match asked {
        Asked::File => route.name(name),
        Asked::Directory => {
            route.enter(name);
            detour(world, route);

            if fastrand::bool() {
                route.typed.push_plain(".");
            }
        }
    }
}
