/// The most arguments a test gives to one command.
/// Windows allows 32,767 characters; Wine starts a command with more, but cuts them off.
/// Redox 0.9.0 hangs as a whole when the pointers to the arguments and the environment
/// variables of a command do not fit into one page of memory, 512 pointers.
pub const MOST_ARGS: usize = if cfg!(target_os = "redox") {
    256
} else if cfg!(windows) {
    10_000
} else {
    1_000_000
};
