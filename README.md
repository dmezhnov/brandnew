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
`brandnew` from it into a directory on your `PATH`. There are builds for
[these systems](#supported-systems); `SHA256SUMS` holds the checksums.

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

## Supported systems

Every release is tested on the versions in the table; `-` for the oldest one alone means that
only the newest one is tested. The programs should also run on the versions in between and on
newer ones, but that is not tested.

<!-- systems: begin -->

| System           | Architectures                                                                                    | Oldest tested         | Newest tested         |
| ---------------- | ------------------------------------------------------------------------------------------------ | --------------------- | --------------------- |
| Linux (glibc)    | aarch64, arm, armv7-gnueabihf, i586, i686, s390x, x86_64-gnu                                     | 2.17                  | 2.43                  |
| Linux (glibc)    | armv5te, sparc64, thumbv7neon                                                                    | 2.23                  | 2.43                  |
| Linux (glibc)    | armv7-gnueabi, powerpc, powerpc64, powerpc64le, x86_64-gnux32                                    | 2.27                  | 2.43                  |
| Linux (glibc)    | riscv64gc                                                                                        | 2.29                  | 2.43                  |
| Linux (glibc)    | loongarch64                                                                                      | 2.36                  | 2.40                  |
| Linux (glibc)    | riscv64a23                                                                                       | 2.39                  | 2.43                  |
| Linux (musl)     | aarch64, arm, armv5te, armv7, i586, i686, loongarch64, powerpc64, powerpc64le, riscv64gc, x86_64 | -                     | -                     |
| Windows          | aarch64, arm64ec                                                                                 | -                     | 11 25H2               |
| Windows          | i686, x86_64                                                                                     | Server 2016 (10 1607) | Server 2025 (11 24H2) |
| macOS            | aarch64, x86_64                                                                                  | 15                    | 26                    |
| Android          | aarch64, arm, armv7, i686, thumbv7neon, x86_64                                                   | 5.0                   | 7.0                   |
| OpenHarmony      | x86_64                                                                                           | -                     | 7.0                   |
| Cygwin           | x86_64                                                                                           | -                     | 3.6                   |
| FreeBSD          | aarch64, i686, x86_64                                                                            | 12.0                  | 15.2                  |
| FreeBSD          | riscv64gc                                                                                        | 13.0                  | 15.2                  |
| FreeBSD          | powerpc, powerpc64, powerpc64le                                                                  | 13.1                  | 15.2                  |
| FreeBSD          | armv6, armv7                                                                                     | 13.2                  | 15.2                  |
| NetBSD           | aarch64, i586, i686, sparc64, x86_64                                                             | 9.0                   | 11.1                  |
| NetBSD           | armv6, armv7                                                                                     | 10.0                  | 11.1                  |
| NetBSD           | powerpc, riscv64gc                                                                               | 11.0                  | 11.1                  |
| OpenBSD          | aarch64, riscv64gc, sparc64, x86_64                                                              | -                     | 8.0                   |
| DragonFly BSD    | x86_64                                                                                           | 6.4.0                 | 6.4.2                 |
| illumos (OmniOS) | x86_64                                                                                           | r151044               | r151060               |
| Solaris          | x86_64                                                                                           | -                     | 11.4                  |
| Fuchsia          | aarch64, x86_64                                                                                  | -                     | 34                    |
| Redox            | x86_64                                                                                           | -                     | 0.9.0                 |

<!-- systems: end -->

## License

MIT
