use std::path::is_separator;

/// What stands between two names: "/", or a backslash where the system takes that too.
pub fn separator() -> &'static str {
    if is_separator('\\') && fastrand::bool() {
        "\\"
    } else {
        "/"
    }
}
