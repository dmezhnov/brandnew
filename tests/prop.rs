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
        pub mod retry_killed;
        pub mod run_command;
        pub mod stderr;
        pub mod stdout;
    }
    pub mod files {
        pub mod entries;
    }
    #[cfg(all(target_arch = "sparc64", target_env = "gnu"))]
    pub mod os {
        pub mod getrandom;
    }
    pub mod property {
        pub mod any_arg;
        pub mod any_args;
        pub mod arg;
        pub mod check_output;
        pub mod check_run;
        pub mod component;
        pub mod current_dir;
        pub mod drop_missing;
        pub mod make_dirs;
        pub mod path_len;
        pub mod reference;
        pub mod run_for;
        pub mod safe_parts;
        pub mod shape;
        pub mod start;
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

/// Runs each command with random paths for half a minute. The only test of this file: it
/// changes the current directory of the process.
#[test]
fn any_paths_are_created_or_reported() {
    for name in [NEW, BRANDNEW] {
        let checked = run_for(
            Duration::from_secs(30),
            &(Just(binary(name)), any_args()),
            |(bin, args)| check_run(&bin, &args),
        );

        println!("{name}: {checked} runs checked");
    }
}
