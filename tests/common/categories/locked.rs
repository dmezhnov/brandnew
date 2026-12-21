use std::fs;

use crate::common::files::temp_dir::TempDir;
use crate::common::os::refusal::refusal;
use crate::common::os::set_mode::set_mode;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::detour::detour;
use crate::common::paths::finish::finish;
use crate::common::paths::pass_missing::pass_missing;
use crate::common::paths::walk::walk;

/// A directory without the right to write in it or to search it, where the system has
/// such rights and the user is not root.
pub fn locked() -> Vec<Category> {
    let mut categories = Vec::new();
    let probe = TempDir::new();

    for (right, mode) in [("write in", 0o555), ("search", 0o600)] {
        let dir = probe.0.join(right);

        fs::create_dir(&dir).unwrap();
        let _ = set_mode(&dir, mode);

        let Some(reason) = refusal(&dir.join("x")) else {
            continue;
        };

        for asked in Asked::BOTH {
            let reason = reason.clone();

            categories.push(Category::new(
                format!("{asked}: in a directory without the right to {right} it"),
                move |world| {
                    let mut route = walk(world);
                    let (dir, name) = (world.name(), world.name());

                    route.enter(&dir);

                    let path = world.top.join(&route.place);

                    fs::create_dir(&path).unwrap();
                    set_mode(&path, mode).unwrap();
                    detour(world, &mut route);
                    pass_missing(world, &mut route, fastrand::usize(..=2));
                    finish(world, &mut route, &name, asked);
                    world.expect(route, asked, Answer::Failed(reason.clone()));
                },
            ));
        }
    }

    categories
}
