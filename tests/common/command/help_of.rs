/// The help text expected from the command `name`, without styles.
pub fn help_of(name: &str) -> String {
    format!(
        "\
Create new files and directories. A path ending in '/' is a directory, any other path an empty file; missing parent directories are created.

Usage: {name} <PATH>...

Arguments:
  <PATH>...  Paths to create, e.g. notes.txt src/lib/ a/b/c.md

Options:
  -h, --help         Print help
  -v, -V, --version  Print version
"
    )
}
