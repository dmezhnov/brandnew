use super::usage_line::usage_line;
use crate::command::styles::{Styles, STYLES};
use crate::texts::{Messages, TEXTS};

/// The text of `--help` for the command `name`.
pub(crate) fn help_text(name: &str) -> String {
    let usage: String = usage_line(name);
    let Styles {
        heading, literal, ..
    } = STYLES;
    let Messages {
        about,
        paths,
        arguments,
        about_paths,
        options,
        about_help,
        about_version,
        ..
    } = TEXTS;

    format!(
        "\
{about}

{usage}

{heading}{arguments}{heading:#}
  {paths}  {about_paths}

{heading}{options}{heading:#}
  {literal}-h{literal:#}, {literal}--help{literal:#}         {about_help}
  {literal}-v{literal:#}, {literal}-V{literal:#}, {literal}--version{literal:#}  {about_version}
"
    )
}
