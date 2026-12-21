use std::fs;

use crate::common::os::is_root::is_root;
use crate::common::os::set_mode::set_mode;
use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::detour::detour;
use crate::common::paths::finish::finish;
use crate::common::paths::kind::Kind;
use crate::common::paths::link::link;
use crate::common::paths::pass_missing::pass_missing;
use crate::common::paths::walk::walk;

/// A directory without the right to write in it or to search it, where the system has
/// such rights and the user is not root. A link into the second leads nowhere either.
pub fn locked() -> Vec<Category> {
    let mut categories = Vec::new();
    let has_links = SYSTEM.kinds.contains(&Kind::LinkToDirectory);

    if !SYSTEM.has_rights || is_root() {
        return categories;
    }

    for (right, mode) in [("write in", 0o555), ("search", 0o600)] {
        for asked in Asked::BOTH {
            categories.push(Category::new(
                format!("{asked}: in a directory without the right to {right} it"),
                move |world| {
                    let mut route = walk(world);
                    let (dir, name) = (world.name(), world.name());

                    let place = route.place.join(&dir.raw);
                    let path = world.top.join(&place);

                    fs::create_dir(&path).unwrap();

                    if has_links && mode == 0o600 && fastrand::bool() {
                        let to_inside = world.name();

                        link(world, &route.place.join(&to_inside.raw), &place.join("x"));
                        route.enter(&to_inside);
                        route.is_blocked = true;
                    } else {
                        route.enter(&dir);
                    }

                    set_mode(&path, mode).unwrap();
                    detour(world, &mut route);
                    pass_missing(world, &mut route, fastrand::usize(..=2));
                    finish(world, &mut route, &name, asked);
                    world.expect(route, asked, Answer::Failed("permission denied".into()));
                },
            ));
        }
    }

    categories
}
