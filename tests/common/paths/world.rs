use std::{
    collections::{BTreeSet, HashSet},
    ffi::{OsStr, OsString},
    fs,
    path::{Path, PathBuf},
};

use super::answer::Answer;
use super::asked::Asked;
use super::case::Case;
use super::entry::Entry;
use super::letters::letters;
use super::route::Route;
use super::text::Text;
use super::tree::tree;
use crate::common::command::stderr::stderr;
use crate::common::command::stdout::stdout;
use crate::common::files::sandbox::Sandbox;
use crate::common::os::system::SYSTEM;

/// A random disk, and the paths that one run of a command gets there.
pub struct World {
    /// The directory that holds the disk.
    pub top: PathBuf,
    /// Where the command starts, from the top.
    pub start: PathBuf,
    pub cases: Vec<Case>,
    /// How many names of the path in work may still be long: some systems take only
    /// 1,023 bytes for a whole path.
    pub long_names: usize,
    names: HashSet<OsString>,
    sandbox: Sandbox,
}

impl World {
    /// Only the directories that lead to the start. Where links count for the length of a
    /// path, the top has none in it: the temporary directory of macOS is behind one.
    pub fn new(sandbox: Sandbox) -> Self {
        let outer = if SYSTEM.counts_links {
            fs::canonicalize(&sandbox.start).unwrap()
        } else {
            sandbox.start.clone()
        };
        let mut world = World {
            top: outer.join("top"),
            start: PathBuf::new(),
            cases: Vec::new(),
            long_names: 0,
            names: HashSet::new(),
            sandbox,
        };
        // Fuchsia: a program cannot reach above the directory it starts in.
        let most = if cfg!(target_os = "fuchsia") { 0 } else { 3 };

        for _ in 0..fastrand::usize(..=most) {
            let name = world.name();

            world.start.push(name.raw);
        }

        world.sandbox.start = world.top.join(&world.start);
        fs::create_dir_all(&world.sandbox.start).unwrap();
        world
    }

    /// A random name that nothing in this world has yet: two paths meet only where a
    /// category makes them meet.
    pub fn name(&mut self) -> Text {
        let longest = SYSTEM.longest_name;

        match fastrand::u8(..20) {
            0 if self.long_names > 0 => {
                self.long_names = self.long_names.saturating_sub(1);
                self.unused(|| {
                    let len = fastrand::choice([longest, fastrand::usize(7..=longest)]).unwrap();

                    Text::plain(&letters(len))
                })
            }
            1..=5 => self.unused(|| {
                let mut name = fastrand::choice(SYSTEM.names()).unwrap();

                name.push_plain(&letters(fastrand::usize(..=3)));
                name
            }),
            _ => self.unused(|| Text::plain(&letters(fastrand::usize(1..=6)))),
        }
    }

    /// A random name of this many bytes that nothing in this world has yet.
    pub fn name_of(&mut self, len: usize) -> Text {
        self.unused(|| Text::plain(&letters(len)))
    }

    /// Adds a path with the answer to it.
    pub fn expect(&mut self, route: Route, asked: Asked, answer: Answer) {
        self.cases.push(Case {
            route,
            asked,
            answer,
        });
    }

    /// Runs the command on all the paths and compares what it prints, its exit code and
    /// the disk after it with the answers.
    pub fn check(&self, category: &str) {
        let args = self.args();
        let before = tree(&self.top);
        let output = self.sandbox.run(&args);
        let after = tree(&self.top);
        let disk: String = before.iter().map(|e| format!("  {e:?}\n")).collect();
        let run = format!(
            "{category}\ncd {:?}\n{} {args:?}\ndisk before, from {:?}:\n{disk}",
            self.sandbox.start, self.sandbox.name, self.top
        );
        let has_failed = |case: &&Case| matches!(case.answer, Answer::Failed(_));
        let failed: String = self
            .cases
            .iter()
            .filter(has_failed)
            .map(Case::line)
            .collect();
        let done: String = self
            .cases
            .iter()
            .filter(|c| !has_failed(c))
            .map(Case::line)
            .collect();
        let code = i32::from(!failed.is_empty());

        assert_eq!(
            (stdout(&output), stderr(&output), output.status.code()),
            (done, failed, Some(code)),
            "{run}"
        );

        let expected: BTreeSet<(PathBuf, Entry)> = &before | &self.made();
        let lost: Vec<_> = expected.difference(&after).collect();
        let stray: Vec<_> = after.difference(&expected).collect();

        assert!(
            lost.is_empty() && stray.is_empty(),
            "{run}not there after it: {lost:?}\nthere instead: {stray:?}"
        );
        assert_eq!(self.sandbox.entries(), ["top"], "{run}");
    }

    /// The command line, with a "--" where a path could be taken for an option.
    fn args(&self) -> Vec<&OsStr> {
        let mut args: Vec<&OsStr> = self
            .cases
            .iter()
            .map(|c| c.route.typed.raw.as_os_str())
            .collect();
        let is_like_option = |arg: &&OsStr| arg.as_encoded_bytes().starts_with(b"-");

        if args.iter().any(is_like_option) || fastrand::u8(..3) == 0 {
            args.insert(0, OsStr::new("--"));
        }

        args
    }

    /// What the command must have made: the created paths with their parents.
    fn made(&self) -> BTreeSet<(PathBuf, Entry)> {
        let mut made = BTreeSet::new();

        for case in &self.cases {
            if case.answer != Answer::Created {
                continue;
            }

            let entry = match case.asked {
                Asked::File => Entry::EmptyFile,
                Asked::Directory => Entry::Directory,
            };
            let parents = case.route.place.ancestors().skip(1);

            made.extend(
                parents
                    .filter(|p| *p != Path::new(""))
                    .map(|p| (p.into(), Entry::Directory)),
            );
            made.insert((case.route.place.clone(), entry));
        }

        made
    }

    /// The first of random names that nothing in this world has yet.
    pub fn unused(&mut self, any: impl Fn() -> Text) -> Text {
        loop {
            let name = any();

            if self.names.insert(name.raw.clone()) {
                return name;
            }
        }
    }
}
