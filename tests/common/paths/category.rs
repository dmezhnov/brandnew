use super::world::World;

/// One kind of path.
pub struct Category {
    pub name: String,
    /// Adds a random path of this kind to a world, with the answer to it.
    pub add: Box<dyn Fn(&mut World)>,
}

impl Category {
    /// Takes the name and what adds a path.
    pub fn new(name: impl Into<String>, add: impl Fn(&mut World) + 'static) -> Self {
        Category {
            name: name.into(),
            add: Box::new(add),
        }
    }
}
