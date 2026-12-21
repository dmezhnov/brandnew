use super::category::Category;
use super::world::World;
use crate::common::categories::again::again;
use crate::common::categories::all::all;
use crate::common::files::sandboxes::sandboxes;

/// Runs each command ten times for every category, each time in a new random world.
/// Other paths come before and after the one of the category.
pub fn check(categories: &[Category]) {
    let others = all();

    for category in categories {
        for _ in 0..10 {
            for sandbox in sandboxes() {
                let mut world = World::new(sandbox);

                for _ in 0..fastrand::choice([0, 0, 0, 1, 2]).unwrap() {
                    (fastrand::choice(&others).unwrap().add)(&mut world);
                }

                (category.add)(&mut world);

                if fastrand::u8(..3) == 0 {
                    (again().add)(&mut world);
                }

                world.check(&category.name);
            }
        }
    }
}
