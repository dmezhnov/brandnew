use super::usage_line::usage_line;
use crate::command::styles::{Styles, STYLES};

/// The text of `--help` for the command `name`.
pub(crate) fn help_text(name: &str) -> String {
    let usage: String = usage_line(name);
    let Styles {
        heading, literal, ..
    } = STYLES;

    format!(
        "\
Create new files and directories. A path ending in '/' is a directory, any other path an empty file; missing parent directories are created.

{usage}

{heading}Arguments:{heading:#}
  <PATH>...  Paths to create, e.g. notes.txt src/lib/ a/b/c.md

{heading}Options:{heading:#}
  {literal}-h{literal:#}, {literal}--help{literal:#}         Print help
  {literal}-v{literal:#}, {literal}-V{literal:#}, {literal}--version{literal:#}  Print version
"
    )
}
