use super::route::Route;
use super::world::World;

/// Types what leads nowhere, or nothing: "./", "/", missing names left at once by "..".
pub fn detour(world: &mut World, route: &mut Route) {
    for _ in 0..fastrand::choice([0, 0, 0, 1, 1, 2]).unwrap() {
        match fastrand::usize(..4) {
            0 => route.stay(),
            1 if !route.typed.raw.is_empty() => route.typed.push_plain("/"),
            depth @ 2.. if !route.is_blocked => {
                let names = depth.saturating_sub(1);

                for _ in 0..names {
                    route.typed.push(&world.name());
                    route.typed.push_plain("/");
                }

                route.typed.push_plain(&"../".repeat(names));
            }
            _ => {}
        }
    }
}
