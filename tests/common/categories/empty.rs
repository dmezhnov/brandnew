use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::route::Route;
use crate::common::paths::text::Text;

/// An empty argument is not the current directory.
pub fn empty() -> Category {
    Category::new("an empty argument", |world| {
        let route = Route {
            typed: Text::new("", "''"),
            ..Route::default()
        };

        world.expect(route, Asked::File, Answer::Failed("empty path".into()));
    })
}
