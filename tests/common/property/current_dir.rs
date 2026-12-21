/// The current directory of the commands, below the sandbox: ".." can lead out of it,
/// but not out of the sandbox. On Fuchsia a program cannot reach above it.
pub const CURRENT_DIR: &[&str] = if cfg!(target_os = "fuchsia") {
    &[]
} else {
    &["w", "w", "w"]
};
