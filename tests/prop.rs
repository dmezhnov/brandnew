//! Property: whatever paths `new` and `brandnew` get, relative or absolute, of any
//! length, with "." and "..", one or thousands, they never panic, report every path
//! truly, leave nothing of a failed one and touch nothing outside the sandbox.

use std::time::Duration;

use proptest::prelude::*;

mod common {
    pub mod command {
        pub mod binary;
        pub mod brandnew;
        pub mod most_args;
        pub mod new;
        pub mod run_command;
        pub mod stderr;
        pub mod stdout;
    }
    pub mod files {
        pub mod entries;
    }
    pub mod property {
        pub mod any_arg;
        pub mod any_args;
        pub mod arg;
        pub mod check_output;
        pub mod check_run;
        pub mod component;
        pub mod current_dir;
        pub mod make_dirs;
        pub mod path_len;
        pub mod reference;
        pub mod run_for;
        pub mod safe_parts;
        pub mod shape;
        pub mod start;
        pub mod trim_dots;
        pub mod twins;
        pub mod visit;
    }
}

use common::command::binary::binary;
use common::command::brandnew::BRANDNEW;
use common::command::new::NEW;
use common::property::any_args::any_args;
use common::property::check_run::check_run;
use common::property::run_for::run_for;

/// Runs the commands with random paths for a minute. The only test of this file: it
/// changes the current directory of the process.
#[test]
fn any_paths_are_created_or_reported() {
    let bins = prop::sample::select(vec![binary(NEW), binary(BRANDNEW)]);
    let checked = run_for(
        Duration::from_secs(60),
        &(bins, any_args()),
        |(bin, args)| check_run(&bin, &args),
    );

    println!("{checked} runs checked");
}
