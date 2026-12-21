/// What a command must say about a path.
#[derive(Clone, PartialEq, Eq)]
pub enum Answer {
    Created,
    Exists,
    /// With the reason.
    Failed(String),
}
