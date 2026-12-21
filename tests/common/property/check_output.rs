use std::process::Output;

use proptest::prelude::*;

use crate::common::command::stderr::stderr;
use crate::common::command::stdout::stdout;

/// Checks the exit code and the line of every path: the expected word, the path, and
/// a reason of our own if it failed.
pub fn check_output(o: &Output, texts: &[String], words: &[&str]) -> Result<(), TestCaseError> {
    let (out, err) = (stdout(o), stderr(o));
    let (mut out_lines, mut err_lines) = (out.lines(), err.lines());

    for (text, word) in texts.iter().zip(words) {
        if *word == "failed" {
            let line = err_lines.next().unwrap_or_default();
            let reason = line.strip_prefix(&format!("failed  {text}: "));

            prop_assert!(
                reason.is_some_and(|r| !r.is_empty()
                    && !r.contains("os error")
                    && !r.contains("unexpected")),
                "{text} must fail, stderr has: {line}"
            );
        } else {
            let line = out_lines.next().unwrap_or_default();

            prop_assert!(
                line == format!("{word:<7} {text}"),
                "{text} must be reported as {word}, stdout has: {line}; stderr: {err}"
            );
        }
    }

    prop_assert_eq!(out_lines.next(), None);
    prop_assert_eq!(err_lines.next(), None);
    prop_assert_eq!(o.status.code(), Some(i32::from(words.contains(&"failed"))));
    Ok(())
}
