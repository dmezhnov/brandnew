/// Where a path starts.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Start {
    /// The current directory: a relative path.
    Current,
    /// The sandbox, named by its absolute path.
    Sandbox,
    /// The path "/" alone.
    Root,
}
