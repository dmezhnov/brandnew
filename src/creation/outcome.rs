/// What happened to one path given on the command line.
#[derive(Debug, PartialEq, Eq)]
pub enum Outcome {
    Created,
    /// The directory already existed: reported, not an error.
    Exists,
    Failed(String),
}
