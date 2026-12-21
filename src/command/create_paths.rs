use std::{borrow::Cow, ffi::OsString, io::Write};

use super::output::{escape_control_chars, print, shown_path};
use crate::creation::{create, Outcome};

/// Creates every path and prints one line per path; returns false if any failed.
pub(crate) fn create_paths(paths: &[OsString], mut out: impl Write, mut err: impl Write) -> bool {
    let mut all_succeeded: bool = true;

    for raw in paths {
        let shown: Cow<'_, str> = shown_path(raw);

        match create(raw) {
            Outcome::Created => print(&mut out, &format!("created {shown}\n")),
            Outcome::Exists => print(&mut out, &format!("exists  {shown}\n")),
            Outcome::Failed(reason) => {
                let reason: String = escape_control_chars(&reason);

                print(&mut err, &format!("failed  {shown}: {reason}\n"));
                all_succeeded = false;
            }
        }
    }

    all_succeeded
}
