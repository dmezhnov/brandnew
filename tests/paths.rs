//! Every kind of path that `new` and `brandnew` can get, each with the answer known
//! beforehand. What does not change the answer is random: the way to the name, its
//! letters and length, the spelling, the other paths of the run.

use std::{
    collections::BTreeMap,
    fs,
    process::{Child, Command, Output, Stdio},
};

mod common {
    pub mod categories {
        pub mod again;
        pub mod all;
        pub mod directory;
        pub mod dots;
        pub mod dotted;
        pub mod empty;
        pub mod free;
        pub mod inside;
        pub mod locked;
        pub mod long_name;
        pub mod long_path;
        pub mod refused_name;
        pub mod root;
        pub mod taken;
    }
    pub mod command {
        pub mod binary;
        pub mod brandnew;
        pub mod new;
        pub mod retry_killed;
        pub mod run_command;
        pub mod stderr;
        pub mod stdout;
    }
    pub mod files {
        pub mod entries;
        pub mod sandbox;
        pub mod sandboxes;
        pub mod temp_dir;
    }
    pub mod paths {
        pub mod answer;
        pub mod asked;
        pub mod case;
        pub mod category;
        pub mod check;
        pub mod detour;
        pub mod entry;
        pub mod finish;
        pub mod kind;
        pub mod letters;
        pub mod link;
        pub mod long_way;
        pub mod pass_missing;
        pub mod put;
        pub mod route;
        pub mod separator;
        pub mod text;
        pub mod tree;
        pub mod walk;
        pub mod wander;
        pub mod world;
    }
    pub mod os {
        pub mod are_dots_text;
        pub mod counts_links;
        pub mod find_kinds;
        pub mod follows_links;
        pub mod is_root;
        pub mod keeps_name;
        pub mod make_link;
        pub mod make_socket;
        pub mod not_utf8;
        pub mod passes_sockets;
        pub mod path_of;
        pub mod refusal;
        pub mod set_mode;
        pub mod system;
        pub mod unusual_names;
    }
}

use common::categories::again::again;
use common::categories::directory::directory;
use common::categories::dots::dots;
use common::categories::dotted::dotted;
use common::categories::empty::empty;
use common::categories::free::free;
use common::categories::inside::inside;
use common::categories::locked::locked;
use common::categories::long_name::long_name;
use common::categories::long_path::long_path;
use common::categories::refused_name::refused_name;
use common::categories::root::root;
use common::categories::taken::taken;
use common::command::retry_killed::retry_killed;
use common::command::stderr::stderr;
use common::command::stdout::stdout;
use common::files::sandboxes::sandboxes;
use common::files::temp_dir::TempDir;
use common::os::are_dots_text::are_dots_text;
use common::os::counts_links::counts_links;
use common::os::find_kinds::find_kinds;
use common::os::is_root::is_root;
use common::os::keeps_name::keeps_name;
use common::os::passes_sockets::passes_sockets;
use common::os::path_of::path_of;
use common::os::refusal::refusal;
use common::os::set_mode::set_mode;
use common::os::system::SYSTEM;
use common::os::unusual_names::unusual_names;
use common::paths::check::check;
use common::paths::kind::Kind;

/// The system takes names and paths as long as the table says, and no longer.
#[test]
fn table_knows_the_longest_name_and_path() {
    let dir = TempDir::new();
    let top = if SYSTEM.counts_links {
        fs::canonicalize(&dir.0).unwrap()
    } else {
        dir.0.clone()
    };
    let takes_name = |len: usize| refusal(&top.join("n".repeat(len))).is_none();
    let takes_path = |len: usize| refusal(&path_of(&top, len)).is_none();

    assert!(takes_name(SYSTEM.longest_name));
    assert!(!takes_name(SYSTEM.longest_name.saturating_add(1)));
    assert!(takes_path(SYSTEM.longest_path));
    assert_eq!(
        takes_path(SYSTEM.longest_path.saturating_add(1)),
        SYSTEM.takes_longer_paths
    );
}

/// The system has the links and sockets that the table says, and no others.
#[test]
fn table_knows_what_can_hold_a_name() {
    let found = find_kinds();

    for kind in Kind::ALL {
        assert_eq!(
            SYSTEM.kinds.contains(&kind),
            found.contains(&kind),
            "{kind}"
        );
    }
}

/// The system takes, changes and refuses the unusual names that the table says.
#[test]
fn table_knows_the_unusual_names() {
    for name in unusual_names() {
        let shown = name.shown.as_str();
        let expected = if SYSTEM.refused_names.contains(&shown) {
            Err(())
        } else {
            Ok(!SYSTEM.changed_names.contains(&shown))
        };

        assert_eq!(keeps_name(&name), expected, "{shown}");
    }
}

/// The system treats dots and links in the middle of a path as the table says.
#[test]
fn table_knows_dots_and_links() {
    assert_eq!(are_dots_text(), SYSTEM.dots_are_text);
    assert_eq!(counts_links(SYSTEM.longest_path), SYSTEM.counts_links);
    assert!(!passes_sockets() || cfg!(target_os = "freebsd"));
}

/// A directory without a right stops the user of the tests only where the table says so.
#[test]
fn table_knows_whether_rights_hold() {
    let dir = TempDir::new();

    for (right, mode) in [("write", 0o555), ("search", 0o600)] {
        let locked = dir.0.join(right);

        fs::create_dir(&locked).unwrap();

        let _ = set_mode(&locked, mode);

        assert_eq!(
            refusal(&locked.join("x")).is_some(),
            SYSTEM.has_rights && !is_root(),
            "{right}"
        );
    }
}

/// A free name is created with the parents it lacks.
#[test]
fn free_name_is_created() {
    check(&free());
}

/// A directory that exists is reported; it is an error only when a file is asked for.
#[test]
fn directory_exists() {
    check(&directory());
}

/// A name of anything else is an error and is left as it was.
#[test]
fn taken_name_is_an_error() {
    check(&taken());
}

/// Nothing is created inside what is not a directory.
#[test]
fn not_a_directory_is_an_error() {
    check(&inside());
}

/// Nothing is created in a directory without the right to write in it or to search it.
#[test]
fn locked_directory_is_an_error() {
    check(&locked());
}

/// A name too long is an error, and dropped before "..".
#[test]
fn name_too_long_is_an_error() {
    check(&long_name());
}

/// A name that the system does not take is an error.
#[test]
fn refused_name_is_an_error() {
    check(&refused_name());
}

/// The longest path of the system is created, a longer one is an error.
#[test]
fn longest_path_is_created() {
    check(&long_path());
}

/// Dots at the end of a longer name are a part of it.
#[test]
fn name_with_dots_at_the_end_is_a_file() {
    check(&dotted());
}

/// "." and ".." at the end name a directory.
#[test]
fn dots_at_the_end_name_a_directory() {
    check(&[dots()]);
}

/// The root of the file system is a directory that exists.
#[test]
fn root_exists() {
    check(&[root()]);
}

/// An empty argument is an error.
#[test]
fn empty_argument_is_an_error() {
    check(&[empty()]);
}

/// A path meets what an earlier one of the same run has made.
#[test]
fn later_path_meets_an_earlier_one() {
    check(&[again()]);
}

/// Eight commands at once get the same names: each name is created by one of them, the
/// others report it as a file that already exists.
#[test]
fn commands_at_once_create_each_name_once() {
    let names: Vec<String> = (0..200).map(|i| format!("n{i}")).collect();

    for _ in 0..10 {
        for s in sandboxes() {
            let start = |_| {
                let mut command = s.command();

                command
                    .args(&names)
                    .stdin(Stdio::null())
                    .stdout(Stdio::piped())
                    .stderr(Stdio::piped());

                let child = command.spawn().unwrap();

                (command, child)
            };
            let runs: Vec<(Command, Child)> = (0..8).map(start).collect();
            let outputs: Vec<Output> = runs
                .into_iter()
                .map(|(mut command, child)| {
                    retry_killed(&mut command, child.wait_with_output().unwrap()).unwrap()
                })
                .collect();
            let mut lines: BTreeMap<String, usize> = BTreeMap::new();

            for line in outputs
                .iter()
                .flat_map(|o| [stdout(o), stderr(o)])
                .flat_map(|text| text.lines().map(String::from).collect::<Vec<_>>())
            {
                let count = lines.entry(line).or_default();

                *count = count.saturating_add(1);
            }

            let expected: BTreeMap<String, usize> = names
                .iter()
                .flat_map(|n| {
                    [
                        (format!("created {n}"), 1),
                        (format!("failed  {n}: already exists as a file"), 7),
                    ]
                })
                .collect();

            assert_eq!(lines, expected);
        }
    }
}
