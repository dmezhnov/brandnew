use super::route::Route;
use super::wander::wander;
use super::world::World;

/// A random way through existing directories, by a relative or an absolute path.
pub fn walk(world: &mut World) -> Route {
    let route = if fastrand::bool() {
        Route::relative(&world.start)
    } else {
        Route::absolute(&world.top)
    };

    wander(world, route)
}
