use super::free::free;
use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::case::Case;
use crate::common::paths::category::Category;

/// A path that meets an earlier one of the same run: the same again, or one below it.
pub fn again() -> Category {
    Category::new("a path that meets an earlier one", |world| {
        if world.cases.is_empty() {
            (fastrand::choice(free()).unwrap().add)(world);
        }

        let Case {
            mut route,
            asked,
            answer,
        } = fastrand::choice(&world.cases).unwrap().clone();
        let has_room = route.kept.raw.len().saturating_add(300) < SYSTEM.longest_path;

        match (answer, asked, fastrand::bool()) {
            (Answer::Created, Asked::File, true) => {
                let reason = "already exists as a file";

                world.expect(route, asked, Answer::Failed(reason.into()));
            }
            (Answer::Created, Asked::File, false) => {
                let reason = format!("{} is not a directory", route.kept.shown);
                let name = world.name();

                route.typed.push_plain("/");
                route.name(&name);
                world.expect(route, asked, Answer::Failed(reason));
            }
            (Answer::Created, Asked::Directory, true) if has_room => {
                let name = world.name();

                route.typed.push_plain("/");
                route.name(&name);
                world.expect(route, Asked::File, Answer::Created);
            }
            (Answer::Created, Asked::Directory, _) => {
                world.expect(route, asked, Answer::Exists);
            }
            (answer, ..) => world.expect(route, asked, answer),
        }
    })
}
