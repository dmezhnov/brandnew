> [!WARNING]
> This is a test version that has not been tested enough yet: expect bugs. It is not in
> any package manager yet either: not on crates.io, not in Homebrew, apt, winget or
> others. Install it only as described [below](#install).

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

Without Rust: download the archive for your platform from the
[latest release](https://github.com/dmezhnov/brandnew/releases/latest) and put `new` and
`brandnew` from it into a directory on your `PATH`. There are builds for Linux, macOS,
Windows, Android, the BSDs and other systems; `SHA256SUMS` holds the checksums.

With [mise](https://mise.jdx.dev):

```sh
mise use -g github:dmezhnov/brandnew
```

With Rust:

```sh
cargo install --git https://github.com/dmezhnov/brandnew
```

## Usage

```text
new <PATH>...
```

- A path that ends in `/` or in the name `.` or `..` is a directory, any other path is an
  empty file. On Windows `\` works like `/`.
- Missing parent directories are created; only the paths you name are listed.
- An existing directory is reported as `exists` and is not an error.
- Anything else that already exists is reported as `failed`, e.g.
  `failed  notes.txt: already exists as a file`: it is left untouched, the other paths are
  still created, and the exit code is 1.
- `name/..` is dropped when `name` does not exist: `new x/../x` creates only `x`.
- A path that fails leaves no new parent directories behind.

| Exit code | Meaning                            |
| --------- | ---------------------------------- |
| 0         | every path was created or exists   |
| 1         | at least one path failed           |
| 2         | wrong command line (e.g. no paths) |

## License

MIT
