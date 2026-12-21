use std::env;

/// Whether root runs the tests, whom no rights stop. Who starts them says so.
pub fn is_root() -> bool {
    env::var("BRANDNEW_TESTS_AS_ROOT").is_ok_and(|v| v == "true")
}
