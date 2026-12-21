# brandnew

Create new files and directories in one command.

```console
$ new notes.txt src/utils/ docs/guide/intro.md
created notes.txt
created src/utils/
created docs/guide/intro.md
```

The package installs two identical commands: `new` and `brandnew`. Use `brandnew` where
`new` is taken by another program.

## Install

```sh
cargo install brandnew
```

## Usage

```text
new <PATH>...
```

- A path ending in `/` is a directory, any other path is an empty file.
- Missing parent directories are created; only the paths you name are listed.
- An existing directory is reported as `exists` and is not an error.
- An existing file is an error: it is left untouched, the other paths are still created,
  and the exit code is 1.

| Exit code | Meaning                            |
| --------- | ---------------------------------- |
| 0         | every path was created or exists   |
| 1         | at least one path failed           |
| 2         | wrong command line (e.g. no paths) |

## Development

```sh
mise install   # Rust, Bun, trunk
mise test      # all tests
mise lint      # clippy, rustfmt check and the other trunk linters
mise format    # all formatters
```

## Publishing

Changes reach `main` only through a release, never a direct push:

```sh
mise publish 0.2.0 "What changed"   # mise test -> Cargo.toml version -> commit -> push to test -> wait for CI
```

The task refuses a version whose tag `v<version>` already exists, runs `mise test`, writes the
version into `Cargo.toml` and `Cargo.lock`, commits everything and pushes the commit to `test`.
There `.github/workflows/publish.yml` runs `mise test` and `cargo publish --dry-run`, and only when
both are green fast-forwards `main`, tags `v<version>` and creates the GitHub release with the
commit message as its notes; a red run leaves `main` untouched. The workflow pushes through the
deploy key in the `RELEASE_SSH_KEY` secret, because GitHub refuses a `GITHUB_TOKEN` push that
changes `.github/workflows/`.

## License

MIT
