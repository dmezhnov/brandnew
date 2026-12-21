use std::process::Output;

use crate::common::command::stderr::stderr;
use crate::common::command::stdout::stdout;

/// Asserts a failure for `arg`: exit 1, stderr names the path, stdout empty.
pub fn assert_fails(o: &Output, arg: &str) {
    assert_eq!(o.status.code(), Some(1), "stderr: {}", stderr(o));

    let prefix = format!("failed  {arg}: ");

    assert!(stderr(o).starts_with(&prefix), "stderr: {}", stderr(o));
    assert_eq!(stdout(o), "");
}
