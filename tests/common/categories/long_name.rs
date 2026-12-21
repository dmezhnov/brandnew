use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::finish::finish;
use crate::common::paths::pass_missing::pass_missing;
use crate::common::paths::walk::walk;

/// A name longer than the system takes: an error that leaves nothing. Before ".." it is
/// dropped, as any name that nothing has.
pub fn long_name() -> Vec<Category> {
    let mut categories = Vec::new();
    let too_long = SYSTEM.longest_name.saturating_add(1);

    for asked in Asked::BOTH {
        for place in ["at the end", "in the middle", "before \"..\""] {
            categories.push(Category::new(
                format!("{asked}: a name too long {place}"),
                move |world| {
                    let mut route = walk(world);
                    let more = fastrand::choice([0, 1, 45]).unwrap();
                    let long = world.name_of(too_long.saturating_add(more));
                    let name = world.name();

                    pass_missing(world, &mut route, fastrand::usize(..=3));

                    if place == "before \"..\"" {
                        route.typed.push(&long);
                        route.typed.push_plain("/../");
                        finish(world, &mut route, &name, asked);
                        world.expect(route, asked, Answer::Created);
                        return;
                    }

                    route.is_blocked = true;

                    if place == "in the middle" {
                        route.enter(&long);
                        finish(world, &mut route, &name, asked);
                    } else {
                        finish(world, &mut route, &long, asked);
                    }

                    world.expect(route, asked, Answer::Failed("name too long".into()));
                },
            ));
        }
    }

    categories
}
