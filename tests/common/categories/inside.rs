use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::detour::detour;
use crate::common::paths::finish::finish;
use crate::common::paths::kind::Kind;
use crate::common::paths::put::put;
use crate::common::paths::walk::walk;

/// Something else than a directory lies in the middle of the path: the reason names it.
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

                    let what = match kind {
                        Kind::LinkToItself => "a link that leads to itself",
                        Kind::BrokenLink => "a broken link",
                        _ => "not a directory",
                    };
                    let reason = format!("{} is {what}", route.kept.shown);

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
                    world.expect(route, asked, Answer::Failed(reason));
                },
            ));
        }
    }

    categories
}
