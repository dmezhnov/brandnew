//! Acceptance tests of the commands `new` and `brandnew`.

use std::{fs, thread, time::Duration};

mod common {
    pub mod assertions {
        pub mod assert_fails;
        pub mod assert_fails_with;
        pub mod assert_succeeds;
        pub mod assert_usage_error;
        pub mod is_empty_file;
    }
    pub mod command {
        pub mod binary;
        pub mod brandnew;
        pub mod help_of;
        pub mod max_args;
        pub mod most_args;
        pub mod new;
        pub mod run_command;
        pub mod run_styled;
        pub mod stderr;
        pub mod stdout;
    }
    pub mod files {
        pub mod entries;
        pub mod sandbox;
    }
}

use common::assertions::assert_fails::assert_fails;
use common::assertions::assert_fails_with::assert_fails_with;
use common::assertions::assert_succeeds::assert_succeeds;
use common::assertions::assert_usage_error::assert_usage_error;
use common::assertions::is_empty_file::is_empty_file;
use common::command::brandnew::BRANDNEW;
use common::command::help_of::help_of;
use common::command::max_args::max_args;
use common::command::new::NEW;
use common::command::run_command::run_command;
use common::command::run_styled::run_styled;
use common::command::stderr::stderr;
use common::command::stdout::stdout;
use common::files::entries::entries;
use common::files::sandbox::Sandbox;

/// `new a.txt` creates an empty file.
#[test]
fn creates_empty_file() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["a.txt"]);

    assert_succeeds(&o, "created a.txt\n");
    assert!(is_empty_file(&s.path("a.txt")));
}

/// Missing parents are created silently: only the given path is listed.
#[test]
fn creates_missing_parents_silently() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["a/b/c.txt"]);

    assert_succeeds(&o, "created a/b/c.txt\n");
    assert!(s.path("a/b").is_dir());
    assert!(is_empty_file(&s.path("a/b/c.txt")));
}

/// A trailing slash means a directory.
#[test]
fn trailing_slash_creates_directory() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["d/e/"]);

    assert_succeeds(&o, "created d/e/\n");
    assert!(s.path("d/e").is_dir());
}

/// Several paths at once, listed in argument order.
#[test]
fn creates_several_paths_in_order() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["x.txt", "y/", "z/w.md"]);

    assert_succeeds(&o, "created x.txt\ncreated y/\ncreated z/w.md\n");
    assert!(is_empty_file(&s.path("x.txt")));
    assert!(s.path("y").is_dir());
    assert!(is_empty_file(&s.path("z/w.md")));
}

/// An existing directory is reported, not an error.
#[test]
fn existing_directory_is_not_an_error() {
    let s = Sandbox::new();

    fs::create_dir(s.path("d")).unwrap();

    let o = s.run(NEW, &["d/"]);

    assert_succeeds(&o, "exists  d/\n");
}

/// An existing file is an error; it is left untouched; other paths still run.
#[test]
fn existing_file_is_an_error_and_untouched() {
    let s = Sandbox::new();
    let f = s.path("notes.txt");

    fs::write(&f, "keep me").unwrap();

    let before = fs::metadata(&f).unwrap().modified().unwrap();

    thread::sleep(Duration::from_millis(20));

    let o = s.run(NEW, &["notes.txt", "g.txt"]);

    assert_eq!(o.status.code(), Some(1));
    assert_eq!(stderr(&o), "failed  notes.txt: file already exists\n");
    assert_eq!(stdout(&o), "created g.txt\n");
    assert_eq!(fs::read_to_string(&f).unwrap(), "keep me");
    assert_eq!(fs::metadata(&f).unwrap().modified().unwrap(), before);
    assert!(is_empty_file(&s.path("g.txt")));
}

/// The same for a file that the first check misses: `missing/..` resolves only once
/// the parent is created.
#[test]
fn file_found_only_on_creation_is_untouched() {
    let s = Sandbox::new();

    fs::write(s.path("x.txt"), "keep me").unwrap();

    let o = s.run(NEW, &["missing/../x.txt"]);

    assert_fails_with(&o, "missing/../x.txt", "file already exists");
    assert_eq!(fs::read_to_string(s.path("x.txt")).unwrap(), "keep me");
    assert_eq!(s.entries(), ["x.txt"]);
}

/// File requested where a directory exists, and the reverse.
#[test]
fn type_mismatch_is_an_error() {
    let s = Sandbox::new();

    fs::create_dir(s.path("foo")).unwrap();
    fs::write(s.path("bar"), "").unwrap();

    let o = s.run(NEW, &["foo"]);

    assert_fails(&o, "foo");
    assert!(s.path("foo").is_dir());

    let o = s.run(NEW, &["bar/"]);

    assert_fails(&o, "bar/");
    assert!(is_empty_file(&s.path("bar")));
}

/// Other failures (a parent is a file) are reported with the path.
#[test]
fn parent_is_a_file_is_an_error() {
    let s = Sandbox::new();

    fs::write(s.path("p"), "").unwrap();

    let o = s.run(NEW, &["p/q.txt", "ok/"]);

    assert_eq!(o.status.code(), Some(1));
    assert!(
        stderr(&o).starts_with("failed  p/q.txt: "),
        "stderr: {}",
        stderr(&o)
    );
    assert_eq!(stdout(&o), "created ok/\n");
}

/// An empty argument is an error, not the current directory.
#[test]
fn empty_path_is_an_error() {
    let s = Sandbox::new();
    let o = s.run(NEW, &[""]);

    assert_fails_with(&o, "''", "empty path");
}

/// No paths: help on stderr, exit 2.
#[test]
fn no_paths_prints_help_to_stderr() {
    for name in [NEW, BRANDNEW] {
        for args in [&[][..], &["--"]] {
            let s = Sandbox::new();
            let o = s.run(name, args);

            assert_eq!(o.status.code(), Some(2), "{args:?}");
            assert_eq!(stderr(&o), help_of(name), "{args:?}");
            assert_eq!(stdout(&o), "", "{args:?}");
        }
    }
}

/// Help and version, also next to a path, which is not created.
#[test]
fn help_and_version() {
    for name in [NEW, BRANDNEW] {
        let version = format!("brandnew {}\n", env!("CARGO_PKG_VERSION"));

        for (flags, expected) in [
            (&["-h", "--help", "-hh"][..], help_of(name)),
            (&["-v", "-V", "--version", "-vV"], version),
        ] {
            for flag in flags {
                for args in [
                    &[*flag][..],
                    &[flag, flag],
                    &["a.txt", flag],
                    &[flag, "a.txt"],
                ] {
                    let s = Sandbox::new();
                    let o = s.run(name, args);

                    assert_eq!(o.status.code(), Some(0), "{args:?}");
                    assert_eq!(stdout(&o), expected, "{args:?}");
                    assert_eq!(stderr(&o), "", "{args:?}");
                    assert!(s.entries().is_empty(), "{args:?}");
                }
            }
        }
    }
}

/// Help together with version is an error, in any order.
#[test]
fn help_with_version_is_an_error() {
    for args in [
        &["-V", "-h"][..],
        &["-h", "-V"],
        &["-v", "--help"],
        &["--help", "a.txt", "--version"],
        &["-hV"],
        &["-vh"],
    ] {
        assert_usage_error(
            args,
            "the argument '--version' cannot be used with '--help'",
        );
    }
}

/// An unknown option is an error wherever it stands; no path is created.
#[test]
fn unknown_option_is_an_error() {
    for (args, option) in [
        (&["--nope"][..], "--nope"),
        (&["--nope=x"], "--nope"),
        (&["a.txt", "--nope"], "--nope"),
        (&["--help", "--nope"], "--nope"),
        (&["-V", "--nope"], "--nope"),
        (&["--hel"], "--hel"),
        (&["-x"], "-x"),
        (&["-hx"], "-x"),
        (&["-H"], "-H"),
    ] {
        assert_usage_error(
            args,
            &format!("unexpected argument '{option}' found\n\n  tip: to pass '{option}' as a value, use '-- {option}'"),
        );
    }
}

/// The flags take no value.
#[test]
fn flag_with_a_value_is_an_error() {
    for (arg, option, value) in [
        ("--help=x", "--help", "x"),
        ("--version=", "--version", ""),
        ("-h=x", "-h", "x"),
    ] {
        assert_usage_error(
            &[arg],
            &format!("unexpected value '{value}' for '{option}' found; no more were expected"),
        );
    }
}

/// Control characters in a wrong argument are shown escaped.
#[test]
fn control_characters_in_usage_errors_are_shown_escaped() {
    let shown = r"--a\n\u{1b}[31mb";

    assert_usage_error(
        &["--a\n\x1b[31mb"],
        &format!("unexpected argument '{shown}' found\n\n  tip: to pass '{shown}' as a value, use '-- {shown}'"),
    );
    assert_usage_error(
        &["--help=a\n\x1b[31mb"],
        r"unexpected value 'a\n\u{1b}[31mb' for '--help' found; no more were expected",
    );
}

/// After "--" everything is a path; "-" is a path anywhere.
#[test]
fn dashes_as_paths() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["-", "--", "--help", "-V", "--"]);

    assert_succeeds(&o, "created -\ncreated --help\ncreated -V\ncreated --\n");
    assert_eq!(s.entries(), ["-", "--", "--help", "-V"]);
}

/// Styles: bold and colors where the terminal shows them; NO_COLOR and pipes get plain text.
#[test]
fn styled_help_and_errors() {
    let help = stdout(&run_styled("--help", "CLICOLOR_FORCE"));

    for styled in [
        "\x1b[1m\x1b[4mUsage:\x1b[0m \x1b[1mnew\x1b[0m <PATH>...\n",
        "\x1b[1m\x1b[4mArguments:\x1b[0m\n",
        "\x1b[1m\x1b[4mOptions:\x1b[0m\n",
        "  \x1b[1m-h\x1b[0m, \x1b[1m--help\x1b[0m         Print help\n",
        "  \x1b[1m-v\x1b[0m, \x1b[1m-V\x1b[0m, \x1b[1m--version\x1b[0m  Print version\n",
    ] {
        assert!(help.contains(styled), "{styled:?} not in {help:?}");
    }

    assert_eq!(
        stderr(&run_styled("--nope", "CLICOLOR_FORCE")),
        "\x1b[1m\x1b[31merror:\x1b[0m unexpected argument '\x1b[33m--nope\x1b[0m' found\n\n  \x1b[32mtip:\x1b[0m to pass '\x1b[33m--nope\x1b[0m' as a value, use '\x1b[32m-- --nope\x1b[0m'\n\n\x1b[1m\x1b[4mUsage:\x1b[0m \x1b[1mnew\x1b[0m <PATH>...\n\nFor more information, try '\x1b[1m--help\x1b[0m'.\n"
    );
    assert_eq!(stdout(&run_styled("--help", "NO_COLOR")), help_of(NEW));
}

/// `brandnew` behaves like `new` and names itself in help.
#[test]
fn brandnew_is_the_same_command() {
    let s = Sandbox::new();
    let o = s.run(BRANDNEW, &["a/b.txt", "c/"]);

    assert_succeeds(&o, "created a/b.txt\ncreated c/\n");
    assert!(is_empty_file(&s.path("a/b.txt")));

    let o = s.run(BRANDNEW, &["--help"]);

    assert!(
        stdout(&o).contains("Usage: brandnew"),
        "stdout: {}",
        stdout(&o)
    );
}

/// As many paths as the system lets one command have. A thread with a stack of its own
/// size: illumos copies the argument list to the stack of the caller.
#[test]
fn as_many_paths_as_the_system_accepts() {
    let check = || {
        let s = Sandbox::new();
        let enough = if cfg!(target_os = "redox") {
            200
        } else {
            1_000
        };
        let mut n = max_args(&s);
        // NetBSD: the limit varies from start to start.
        let o = loop {
            match run_command(s.command(NEW).args(vec!["./"; n])) {
                Ok(o) => break o,
                Err(e) => assert!(n >= enough, "{n}: {e}"),
            }

            n = n.saturating_sub(n.div_ceil(20));
        };

        println!("{n} paths");
        assert!(n >= enough, "{n}");
        assert_succeeds(&o, &"exists  ./\n".repeat(n));
    };

    thread::Builder::new()
        .stack_size(32 << 20)
        .spawn(check)
        .unwrap()
        .join()
        .unwrap();
}

// ---- Edge cases: each must end in a reported outcome, never a panic.

/// A non-UTF-8 name is created and echoed lossily; Apple file systems,
/// Redox and Fuchsia reject such names, so there it is a reported error.
#[cfg(unix)]
#[test]
fn non_utf8_name() {
    use std::{ffi::OsStr, os::unix::ffi::OsStrExt};

    let s = Sandbox::new();
    let name = OsStr::from_bytes(b"f\xff.t");
    let o = s.command(NEW).arg(name).output().unwrap();

    if cfg!(any(
        target_vendor = "apple",
        target_os = "redox",
        target_os = "fuchsia"
    )) {
        assert_fails(&o, "f\u{FFFD}.t");
        return;
    }

    assert_succeeds(&o, "created f\u{FFFD}.t\n");
    assert!(is_empty_file(&s.path("").join(name)));
}

/// Control characters in a name are shown escaped; some systems reject such names,
/// and Redox lists a name with a line break as two.
#[test]
fn control_characters_are_shown_escaped() {
    for (name, shown) in [
        ("a\ncreated b", r"a\ncreated b"),
        ("a\r\tb", r"a\r\tb"),
        ("\x1b[31mred", r"\u{1b}[31mred"),
        ("\u{7f}\u{9b}31m", r"\u{7f}\u{9b}31m"),
        ("файл\n📄", r"файл\n📄"),
    ] {
        let s = Sandbox::new();
        let o = s.run(NEW, &[name]);

        if cfg!(target_os = "linux") || o.status.success() {
            assert_succeeds(&o, &format!("created {shown}\n"));
            assert!(is_empty_file(&s.path(name)), "{shown}");

            if !cfg!(target_os = "redox") {
                assert_eq!(s.entries(), [name]);
            }
        } else {
            assert_fails(&o, shown);
            assert_eq!(stderr(&o).lines().count(), 1, "stderr: {}", stderr(&o));
        }
    }
}

/// A name longer than any file system allows.
#[test]
fn overlong_name() {
    let s = Sandbox::new();
    let name = "n".repeat(300);
    let o = s.run(NEW, &[&name]);

    assert_fails(&o, &name);
    assert!(s.entries().is_empty());
}

/// A 5000-byte path: created where the platform allows such a path
/// (Windows: std adds the \\?\ prefix), otherwise an error with no partial
/// directories left (Unix PATH_MAX, Wine on a Linux file system). The
/// platform's answer comes from std itself, in a separate sandbox.
#[test]
fn overlong_path() {
    let dirs = format!("{}/", "d".repeat(99)).repeat(50);
    let path = format!("{dirs}f");
    let probe = Sandbox::new();
    let allowed = fs::create_dir_all(probe.path(&dirs)).is_ok();

    let s = Sandbox::new();
    let o = s.run(NEW, &[&path]);

    if allowed {
        assert_eq!(o.status.code(), Some(0), "stderr: {}", stderr(&o));
        assert!(is_empty_file(&s.path(&path)));
    } else {
        assert_fails(&o, &path);
        assert!(s.entries().is_empty(), "left: {:?}", s.entries());
    }
}

/// A path that fails midway leaves nothing it created. The parents are missing,
/// so the over-long component is met only after some of them were made.
#[test]
fn failure_removes_created_parents() {
    let long = "n".repeat(300);

    for path in [
        format!("a/b/{long}"),
        format!("a/b/{long}/"),
        format!("a/b/{long}/c/f"),
        format!("a/./b/../{long}"),
    ] {
        let s = Sandbox::new();
        let o = s.run(NEW, &[&path]);

        assert_fails(&o, &path);
        assert!(s.entries().is_empty(), "{path} left: {:?}", s.entries());
    }
}

/// The cleanup touches neither older directories nor those of other paths.
#[test]
fn failure_keeps_directories_it_did_not_create() {
    let s = Sandbox::new();

    fs::create_dir(s.path("old")).unwrap();

    let failing = format!("old/mine/a/{}", "n".repeat(300));
    let o = s.run(NEW, &["old/mine/", &failing, "x.txt"]);

    assert_eq!(o.status.code(), Some(1), "stderr: {}", stderr(&o));
    assert_eq!(stdout(&o), "created old/mine/\ncreated x.txt\n");
    assert!(s.path("old/mine").is_dir());
    assert!(entries(&s.path("old/mine")).is_empty());
}

/// The root and the current directory.
#[test]
fn root_and_current_directory() {
    let s = Sandbox::new();

    for dir in ["/", "./"] {
        let o = s.run(NEW, &[dir]);

        assert_succeeds(&o, &format!("exists  {dir}\n"));
    }

    for dir in [".", ".."] {
        let o = s.run(NEW, &[dir]);

        // Fuchsia: a program cannot reach above its current directory (EINVAL).
        if cfg!(target_os = "fuchsia") && dir == ".." {
            assert_fails(&o, dir);
        } else {
            assert_fails_with(&o, dir, "is an existing directory");
        }
    }

    assert!(s.entries().is_empty());
}

/// Doubled separators and dot components resolve as the OS resolves them.
#[test]
fn doubled_separators_and_dots() {
    // A sandbox each: the file a/b would block the second path's b/..
    for (path, created) in [("a//b", "a/b"), ("a/./b/../c", "a/c")] {
        let s = Sandbox::new();
        let o = s.run(NEW, &[path]);

        assert_succeeds(&o, &format!("created {path}\n"));
        assert!(is_empty_file(&s.path(created)), "{created}");
    }
}

/// A directory path may end in dots and doubled separators.
#[test]
fn directory_path_ending_in_dots() {
    for (path, created) in [("d/./", "d"), ("a/b/./", "a/b"), ("d//.//", "d")] {
        let s = Sandbox::new();
        let o = s.run(NEW, &[path]);

        assert_succeeds(&o, &format!("created {path}\n"));
        assert!(s.path(created).is_dir(), "{created}");
    }
}

/// Non-ASCII names.
#[test]
fn non_ascii_name() {
    let s = Sandbox::new();
    let name = "файл 📄.txt";
    let o = s.run(NEW, &[name]);

    assert_succeeds(&o, &format!("created {name}\n"));
    assert!(is_empty_file(&s.path(name)));
}

/// No write permission in the parent. Root ignores modes (BSD VMs run
/// tests as root): a probe file tells, and the test is skipped with a note.
#[cfg(unix)]
#[test]
fn read_only_parent() {
    use std::os::unix::fs::PermissionsExt;

    let s = Sandbox::new();
    let ro = s.path("ro");

    fs::create_dir(&ro).unwrap();
    fs::set_permissions(&ro, fs::Permissions::from_mode(0o555)).unwrap();

    if fs::write(ro.join("probe"), "").is_ok() {
        println!("read_only_parent skipped: modes are not enforced (running as root?)");
        fs::set_permissions(&ro, fs::Permissions::from_mode(0o755)).unwrap();
        return;
    }

    let o = s.run(NEW, &["ro/x.txt"]);

    fs::set_permissions(&ro, fs::Permissions::from_mode(0o755)).unwrap();
    assert_fails(&o, "ro/x.txt");
    assert!(
        stderr(&o).contains("Permission denied"),
        "stderr: {}",
        stderr(&o)
    );
    assert!(entries(&ro).is_empty());
}

/// Symlinks: a link is never replaced or written through. Fuchsia cannot make one (ENOSYS).
#[cfg(all(unix, not(target_os = "fuchsia")))]
#[test]
fn symlinks() {
    use std::os::unix::fs::symlink;

    let s = Sandbox::new();

    fs::create_dir(s.path("dir")).unwrap();
    fs::write(s.path("file"), "keep").unwrap();
    symlink("missing", s.path("dangling")).unwrap();
    symlink("dir", s.path("ldir")).unwrap();
    symlink("file", s.path("lfile")).unwrap();

    let o = s.run(NEW, &["dangling"]);

    assert_fails_with(&o, "dangling", "file already exists");
    assert!(!s.path("missing").exists());

    let o = s.run(NEW, &["ldir/"]);

    assert_succeeds(&o, "exists  ldir/\n");

    let o = s.run(NEW, &["lfile"]);

    assert_fails_with(&o, "lfile", "file already exists");
    assert_eq!(fs::read_to_string(s.path("file")).unwrap(), "keep");
}
