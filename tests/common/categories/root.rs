use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::route::Route;
use crate::common::paths::text::Text;

/// The root of the file system: a directory that exists, however it is typed.
pub fn root() -> Category {
    Category::new("the root", |world| {
        // On Windows and Cygwin a path that begins with "//" names another computer.
        let has_doubled = !cfg!(any(windows, target_os = "cygwin"));
        let typed = fastrand::choice(if has_doubled {
            ["/", "/.", "/..", "/../", "//", "//."]
        } else {
            ["/", "/.", "/..", "/../", "/./", "/./.."]
        });
        let route = Route {
            typed: Text::plain(typed.unwrap()),
            ..Route::default()
        };

        world.expect(route, Asked::Directory, Answer::Exists);
    })
}
