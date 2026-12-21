use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::finish::finish;
use crate::common::paths::put::put;
use crate::common::paths::walk::walk;

/// Something else than a directory has the name: the reason says what.
pub fn taken() -> Vec<Category> {
    let mut categories = Vec::new();

    for asked in Asked::BOTH {
        for &kind in SYSTEM.kinds.iter().filter(|k| !k.is_directory()) {
            categories.push(Category::new(
                format!("{asked}: the name of {kind}"),
                move |world| {
                    let mut route = walk(world);
                    let name = put(world, kind, &route.place);

                    route.is_blocked = true;
                    finish(world, &mut route, &name, asked);
                    world.expect(
                        route,
                        asked,
                        Answer::Failed(format!("already exists as {kind}")),
                    );
                },
            ));
        }
    }

    categories
}
