use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::finish::finish;
use crate::common::paths::pass_missing::pass_missing;
use crate::common::paths::walk::walk;

/// Nothing has the name: it is created, with the parents it lacks.
pub fn free() -> Vec<Category> {
    let mut categories = Vec::new();

    for asked in Asked::BOTH {
        categories.push(Category::new(
            format!("{asked}: a free name"),
            move |world| {
                let mut route = walk(world);
                let name = world.name();

                finish(world, &mut route, &name, asked);
                world.expect(route, asked, Answer::Created);
            },
        ));
        categories.push(Category::new(
            format!("{asked}: a free name without its parents"),
            move |world| {
                let mut route = walk(world);
                let name = world.name();

                pass_missing(world, &mut route, fastrand::usize(1..=4));
                finish(world, &mut route, &name, asked);
                world.expect(route, asked, Answer::Created);
            },
        ));
    }

    categories
}
