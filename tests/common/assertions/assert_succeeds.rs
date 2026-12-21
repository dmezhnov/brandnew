use std::process::Output;

use crate::common::command::stderr::stderr;
use crate::common::command::stdout::stdout;

/// Asserts a success: exit 0, this stdout, empty stderr.
pub fn assert_succeeds(o: &Output, expected: &str) {
    assert_eq!(o.status.code(), Some(0), "stderr: {}", stderr(o));
    assert_eq!(stdout(o), expected);
    assert_eq!(stderr(o), "");
}
