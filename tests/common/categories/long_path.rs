use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::finish::finish;
use crate::common::paths::long_way::long_way;

/// The longest path that the system takes is created; one byte more is an error that
/// leaves nothing, even if ".." follows: nobody can tell what has the name before it.
pub fn long_path() -> Vec<Category> {
    let mut categories = Vec::new();
    let longest = SYSTEM.longest_path;
    let too_long = longest.saturating_add(1);

    for asked in Asked::BOTH {
        categories.push(Category::new(
            format!("{asked}: the longest path"),
            move |world| {
                let (mut route, name) = long_way(world, longest);

                route.is_blocked = true;
                finish(world, &mut route, &name, asked);
                world.expect(route, asked, Answer::Created);
            },
        ));

        if SYSTEM.takes_longer_paths {
            continue;
        }

        categories.push(Category::new(
            format!("{asked}: a path one byte too long"),
            move |world| {
                let (mut route, mut name) = long_way(world, too_long);

                route.is_blocked = true;

                if !SYSTEM.dots_are_text && fastrand::bool() {
                    route.typed.push(&name);
                    route.typed.push_plain("/../");
                    name = world.name_of(3);
                }

                finish(world, &mut route, &name, asked);
                world.expect(route, asked, Answer::Failed("path too long".into()));
            },
        ));
    }

    categories
}
