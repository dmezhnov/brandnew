use std::{fs, io};

use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::detour::detour;
use crate::common::paths::finish::finish;
use crate::common::paths::kind::Kind;
use crate::common::paths::put::put;
use crate::common::paths::walk::walk;

/// Something else than a directory lies in the middle of the path: the reason names it,
/// or, for a link to itself, is that of the system for the path or, where it only says that
/// nothing is there, for the nearest parent with another answer.
pub fn inside() -> Vec<Category> {
    let mut categories = Vec::new();

    for asked in Asked::BOTH {
        for &kind in SYSTEM.kinds.iter().filter(|k| !k.is_directory()) {
            categories.push(Category::new(
                format!("{asked}: inside {kind}"),
                move |world| {
                    let mut route = walk(world);
                    let holder = put(world, kind, &route.place);
                    let name = world.name();

                    route.enter(&holder);
                    route.is_blocked = true;

                    let reason = match kind {
                        Kind::LinkToItself => None,
                        Kind::BrokenLink => Some(format!("{} is a broken link", route.kept.shown)),
                        _ => Some(format!("{} is not a directory", route.kept.shown)),
                    };

                    for _ in 0..fastrand::usize(..=3) {
                        detour(world, &mut route);

                        if !SYSTEM.dots_are_text && fastrand::u8(..4) == 0 {
                            route.leave();
                        } else {
                            let name = world.name();

                            route.enter(&name);
                        }
                    }

                    detour(world, &mut route);
                    finish(world, &mut route, &name, asked);

                    let reason = reason.unwrap_or_else(|| {
                        let path = world.top.join(&world.start).join(&route.kept.raw);

                        path.ancestors()
                            .filter_map(|a| fs::symlink_metadata(a).err())
                            .find(|e| e.kind() != io::ErrorKind::NotFound)
                            .unwrap()
                            .to_string()
                    });

                    world.expect(route, asked, Answer::Failed(reason));
                },
            ));
        }
    }

    categories
}
