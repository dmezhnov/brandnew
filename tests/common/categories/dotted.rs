use crate::common::os::system::SYSTEM;
use crate::common::paths::answer::Answer;
use crate::common::paths::asked::Asked;
use crate::common::paths::category::Category;
use crate::common::paths::finish::finish;
use crate::common::paths::letters::letters;
use crate::common::paths::text::Text;
use crate::common::paths::walk::walk;

/// A free name that ends in dots but is not "." or "..": a file like any other. Windows
/// cuts such dots off, so it has no such names.
pub fn dotted() -> Vec<Category> {
    if !SYSTEM.names.iter().any(|name| name.raw == "x.") {
        return Vec::new();
    }

    vec![Category::new(
        "new x.: a name with dots at the end",
        |world| {
            let mut route = walk(world);
            let name = world.unused(|| {
                let start = letters(fastrand::usize(..=3));
                let dots = if start.is_empty() {
                    "..."
                } else {
                    fastrand::choice([".", "..", "..."]).unwrap()
                };

                Text::plain(&format!("{start}{dots}"))
            });

            finish(world, &mut route, &name, Asked::File);
            world.expect(route, Asked::File, Answer::Created);
        },
    )]
}
