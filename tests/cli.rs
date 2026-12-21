//! The arguments and the output of the commands `new` and `brandnew`; the paths are in
//! paths.rs.

use std::thread;

mod common {
    pub mod assertions {
        pub mod assert_succeeds;
        pub mod assert_usage_error;
    }
    pub mod command {
        pub mod binary;
        pub mod brandnew;
        pub mod help_of;
        pub mod max_args;
        pub mod most_args;
        pub mod new;
        pub mod retry_killed;
        pub mod run_command;
        pub mod run_styled;
        pub mod stderr;
        pub mod stdout;
    }
    pub mod files {
        pub mod entries;
        pub mod sandbox;
        pub mod sandboxes;
        pub mod temp_dir;
    }
}

use common::assertions::assert_succeeds::assert_succeeds;
use common::assertions::assert_usage_error::assert_usage_error;
use common::command::help_of::help_of;
use common::command::max_args::max_args;
use common::command::run_command::run_command;
use common::command::run_styled::run_styled;
use common::command::stderr::stderr;
use common::command::stdout::stdout;
use common::files::sandboxes::sandboxes;

/// No paths: help on stderr, exit 2.
#[test]
fn no_paths_prints_help_to_stderr() {
    for s in sandboxes() {
        for args in [&[][..], &["--"]] {
            let o = s.run(args);

            assert_eq!(o.status.code(), Some(2), "{args:?}");
            assert_eq!(stderr(&o), help_of(s.name), "{args:?}");
            assert_eq!(stdout(&o), "", "{args:?}");
        }
    }
}

/// Help and version, also next to a path, which is not created.
#[test]
fn help_and_version() {
    for s in sandboxes() {
        let version = format!("brandnew {}\n", env!("CARGO_PKG_VERSION"));

        for (flags, expected) in [
            (&["-h", "--help", "-hh"][..], help_of(s.name)),
            (&["-v", "-V", "--version", "-vV"], version),
        ] {
            for flag in flags {
                for args in [
                    &[*flag][..],
                    &[flag, flag],
                    &["a.txt", flag],
                    &[flag, "a.txt"],
                ] {
                    let o = s.run(args);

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
    for s in sandboxes() {
        let o = s.run(&["-", "--", "--help", "-V", "--"]);

        assert_succeeds(&o, "created -\ncreated --help\ncreated -V\ncreated --\n");
        assert_eq!(s.entries(), ["-", "--", "--help", "-V"]);
    }
}

/// Styles: bold and colors where the terminal shows them; NO_COLOR and pipes get plain text.
#[test]
fn styled_help_and_errors() {
    for s in sandboxes() {
        let usage = format!(
            "\x1b[1m\x1b[4mUsage:\x1b[0m \x1b[1m{}\x1b[0m <PATH>...\n",
            s.name
        );
        let help = stdout(&run_styled(&s, "--help", "CLICOLOR_FORCE"));

        for styled in [
            usage.as_str(),
            "\x1b[1m\x1b[4mArguments:\x1b[0m\n",
            "\x1b[1m\x1b[4mOptions:\x1b[0m\n",
            "  \x1b[1m-h\x1b[0m, \x1b[1m--help\x1b[0m         Print help\n",
            "  \x1b[1m-v\x1b[0m, \x1b[1m-V\x1b[0m, \x1b[1m--version\x1b[0m  Print version\n",
        ] {
            assert!(help.contains(styled), "{styled:?} not in {help:?}");
        }

        assert_eq!(
            stderr(&run_styled(&s, "--nope", "CLICOLOR_FORCE")),
            format!("\x1b[1m\x1b[31merror:\x1b[0m unexpected argument '\x1b[33m--nope\x1b[0m' found\n\n  \x1b[32mtip:\x1b[0m to pass '\x1b[33m--nope\x1b[0m' as a value, use '\x1b[32m-- --nope\x1b[0m'\n\n{usage}\nFor more information, try '\x1b[1m--help\x1b[0m'.\n")
        );
        assert_eq!(
            stdout(&run_styled(&s, "--help", "NO_COLOR")),
            help_of(s.name)
        );
    }
}

/// As many paths as the system lets one command have. A thread with a stack of its own
/// size: illumos copies the argument list to the stack of the caller.
#[test]
fn as_many_paths_as_the_system_accepts() {
    let check = || {
        let enough = if cfg!(target_os = "redox") {
            200
        } else {
            1_000
        };

        for s in sandboxes() {
            let mut n = max_args(&s);
            // NetBSD: the limit varies from start to start.
            let o = loop {
                match run_command(s.command().args(vec!["./"; n])) {
                    Ok(o) => break o,
                    Err(e) => assert!(n >= enough, "{n}: {e}"),
                }

                n = n.saturating_sub(n.div_ceil(20));
            };

            println!("{n} paths");
            assert!(n >= enough, "{n}");
            assert_succeeds(&o, &"exists  ./\n".repeat(n));
        }
    };

    thread::Builder::new()
        .stack_size(32 << 20)
        .spawn(check)
        .unwrap()
        .join()
        .unwrap();
}
