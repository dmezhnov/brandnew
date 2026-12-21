use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::finish::finish;
use crate::common::paths::letters::letters;
use crate::common::paths::pass_missing::pass_missing;
use crate::common::paths::walk::walk;

/// A name that the system does not take, like "a*b" on Windows: an error that leaves
/// nothing. Linux takes every name.
pub fn refused_name() -> Vec<Category> {
    let mut categories = Vec::new();

    for asked in Asked::BOTH {
        if SYSTEM.refused_names.is_empty() {
            continue;
        }

        categories.push(Category::new(
            format!("{asked}: a name that the system refuses"),
            move |world| {
                let mut route = walk(world);
                let mut name = fastrand::choice(SYSTEM.refused()).unwrap();

                name.push_plain(&letters(fastrand::usize(..=3)));
                pass_missing(world, &mut route, fastrand::usize(..=3));
                route.is_blocked = true;
                finish(world, &mut route, &name, asked);
                world.expect(
                    route,
                    asked,
                    Answer::Failed("name has characters that are not allowed here".into()),
                );
            },
        ));
    }

    categories
}
