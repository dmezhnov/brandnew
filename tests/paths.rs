//! Every kind of path that `new` and `brandnew` can get, each with the answer known
//! beforehand. What does not change the answer is random: the way to the name, its
//! letters and length, the spelling, the other paths of the run.

use std::{
    collections::BTreeMap,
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
        pub mod keeps_name;
        pub mod largest;
        pub mod make_link;
        pub mod make_socket;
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
use common::paths::check::check;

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
