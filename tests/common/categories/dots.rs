use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::detour::detour;
use crate::common::paths::kind::Kind;
use crate::common::paths::put::put;
use crate::common::paths::walk::walk;

/// "." or ".." at the end, behind a directory or alone: what it leads to exists. Where
/// dots are text, "link/.." is the directory of the link, so there are none behind a link.
pub fn dots() -> Category {
    Category::new("dots at the end, in a directory", |world| {
        let mut route = walk(world);
        let dirs = SYSTEM.kinds.iter().filter(|k| k.is_directory());
        let kind = *fastrand::choice(dirs.collect::<Vec<_>>()).unwrap();
        let has_link = route.has_link || kind == Kind::LinkToDirectory;

        match fastrand::u8(..4) {
            way if way == 0 || (has_link && SYSTEM.dots_are_text) => {
                let name = put(world, kind, &route.place);
                let missing = world.name();

                route.enter(&name);
                route.typed.push(&missing);
                route.typed.push_plain("/..");
            }
            1 => {
                let name = put(world, kind, &route.place);

                route.enter(&name);
                route
                    .typed
                    .push_plain(fastrand::choice([".", ".."]).unwrap());
            }
            2 if !route.place.as_os_str().is_empty() => route.typed.push_plain(".."),
            _ => route.typed.push_plain("."),
        }

        if fastrand::bool() {
            route.typed.push_plain("/");
            detour(world, &mut route);
        }

        world.expect(route, Asked::Directory, Answer::Exists);
    })
}
