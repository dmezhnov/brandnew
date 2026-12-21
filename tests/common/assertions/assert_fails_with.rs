use std::process::Output;

use super::assert_fails::assert_fails;
use crate::common::command::stderr::stderr;

/// Asserts a failure for `arg` with exactly this reason.
pub fn assert_fails_with(o: &Output, arg: &str, reason: &str) {
    assert_fails(o, arg);
    assert_eq!(stderr(o), format!("failed  {arg}: {reason}\n"));
}
