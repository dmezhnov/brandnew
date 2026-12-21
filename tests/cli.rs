//! Acceptance tests: one per criterion of the v1 spec.

use std::fs;
use std::path::{Path, PathBuf};
use std::process::{Command, Output};
use std::sync::atomic::{AtomicUsize, Ordering};

const NEW: &str = env!("CARGO_BIN_EXE_new");
const BRANDNEW: &str = env!("CARGO_BIN_EXE_brandnew");

/// A fresh empty directory, removed when dropped.
struct Sandbox(PathBuf);

impl Sandbox {
    fn new() -> Self {
        static COUNTER: AtomicUsize = AtomicUsize::new(0);
        let n = COUNTER.fetch_add(1, Ordering::SeqCst);
        let dir = std::env::temp_dir().join(format!("brandnew-test-{}-{n}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        Sandbox(dir)
    }

    fn path(&self, rel: &str) -> PathBuf {
        self.0.join(rel)
    }

    fn run(&self, bin: &str, args: &[&str]) -> Output {
        Command::new(bin)
            .args(args)
            .current_dir(&self.0)
            .output()
            .unwrap()
    }
}

impl Drop for Sandbox {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

fn stdout(o: &Output) -> String {
    String::from_utf8(o.stdout.clone()).unwrap()
}

fn stderr(o: &Output) -> String {
    String::from_utf8(o.stderr.clone()).unwrap()
}

fn is_empty_file(p: &Path) -> bool {
    p.is_file() && fs::metadata(p).unwrap().len() == 0
}

// 1. `new a.txt` creates an empty file.
#[test]
fn creates_empty_file() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["a.txt"]);
    assert_eq!(o.status.code(), Some(0), "stderr: {}", stderr(&o));
    assert!(is_empty_file(&s.path("a.txt")));
    assert_eq!(stdout(&o), "created a.txt\n");
    assert_eq!(stderr(&o), "");
}

// 2 + 5. Missing parents are created silently: only the given path is listed.
#[test]
fn creates_missing_parents_silently() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["a/b/c.txt"]);
    assert_eq!(o.status.code(), Some(0), "stderr: {}", stderr(&o));
    assert!(s.path("a/b").is_dir());
    assert!(is_empty_file(&s.path("a/b/c.txt")));
    assert_eq!(stdout(&o), "created a/b/c.txt\n");
}

// 3. A trailing slash means a directory.
#[test]
fn trailing_slash_creates_directory() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["d/e/"]);
    assert_eq!(o.status.code(), Some(0), "stderr: {}", stderr(&o));
    assert!(s.path("d/e").is_dir());
    assert_eq!(stdout(&o), "created d/e/\n");
}

// 4 + 5. Several paths at once, listed in argument order.
#[test]
fn creates_several_paths_in_order() {
    let s = Sandbox::new();
    let o = s.run(NEW, &["x.txt", "y/", "z/w.md"]);
    assert_eq!(o.status.code(), Some(0), "stderr: {}", stderr(&o));
    assert!(is_empty_file(&s.path("x.txt")));
    assert!(s.path("y").is_dir());
    assert!(is_empty_file(&s.path("z/w.md")));
    assert_eq!(stdout(&o), "created x.txt\ncreated y/\ncreated z/w.md\n");
}

// 5a. An existing directory is reported, not an error.
#[test]
fn existing_directory_is_not_an_error() {
    let s = Sandbox::new();
    fs::create_dir(s.path("d")).unwrap();
    let o = s.run(NEW, &["d/"]);
    assert_eq!(o.status.code(), Some(0), "stderr: {}", stderr(&o));
    assert_eq!(stdout(&o), "exists  d/\n");
    assert_eq!(stderr(&o), "");
}

// 5b. An existing file is an error; it is left untouched; other paths still run.
#[test]
fn existing_file_is_an_error_and_untouched() {
    let s = Sandbox::new();
    let f = s.path("notes.txt");
    fs::write(&f, "keep me").unwrap();
    let before = fs::metadata(&f).unwrap().modified().unwrap();
    std::thread::sleep(std::time::Duration::from_millis(20));

    let o = s.run(NEW, &["notes.txt", "g.txt"]);
    assert_eq!(o.status.code(), Some(1));
    assert_eq!(stderr(&o), "error: notes.txt: file already exists\n");
    assert_eq!(stdout(&o), "created g.txt\n");
    assert_eq!(fs::read_to_string(&f).unwrap(), "keep me");
    assert_eq!(fs::metadata(&f).unwrap().modified().unwrap(), before);
    assert!(is_empty_file(&s.path("g.txt")));
}

// 5c. File requested where a directory exists, and the reverse.
#[test]
fn type_mismatch_is_an_error() {
    let s = Sandbox::new();
    fs::create_dir(s.path("foo")).unwrap();
    fs::write(s.path("bar"), "").unwrap();

    let o = s.run(NEW, &["foo"]);
    assert_eq!(o.status.code(), Some(1));
    assert!(
        stderr(&o).starts_with("error: foo: "),
        "stderr: {}",
        stderr(&o)
    );
    assert!(s.path("foo").is_dir());

    let o = s.run(NEW, &["bar/"]);
    assert_eq!(o.status.code(), Some(1));
    assert!(
        stderr(&o).starts_with("error: bar/: "),
        "stderr: {}",
        stderr(&o)
    );
    assert!(is_empty_file(&s.path("bar")));
}

// 6. Other failures (a parent is a file) are reported with the path.
#[test]
fn parent_is_a_file_is_an_error() {
    let s = Sandbox::new();
    fs::write(s.path("p"), "").unwrap();
    let o = s.run(NEW, &["p/q.txt", "ok/"]);
    assert_eq!(o.status.code(), Some(1));
    assert!(
        stderr(&o).starts_with("error: p/q.txt: "),
        "stderr: {}",
        stderr(&o)
    );
    assert_eq!(stdout(&o), "created ok/\n");
}

// 6. An empty argument is an error, not the current directory.
#[test]
fn empty_path_is_an_error() {
    let s = Sandbox::new();
    let o = s.run(NEW, &[""]);
    assert_eq!(o.status.code(), Some(1));
    assert!(stderr(&o).starts_with("error: "), "stderr: {}", stderr(&o));
}

// 7. No arguments: usage on stderr, exit 2.
#[test]
fn no_arguments_prints_usage() {
    let s = Sandbox::new();
    let o = s.run(NEW, &[]);
    assert_eq!(o.status.code(), Some(2));
    assert!(stderr(&o).contains("Usage: new"), "stderr: {}", stderr(&o));
    assert_eq!(stdout(&o), "");
}

// 7. --help and --version.
#[test]
fn help_and_version() {
    let s = Sandbox::new();
    for flag in ["-h", "--help"] {
        let o = s.run(NEW, &[flag]);
        assert_eq!(o.status.code(), Some(0));
        assert!(stdout(&o).contains("Usage: new"), "stdout: {}", stdout(&o));
    }
    for flag in ["-V", "--version"] {
        let o = s.run(NEW, &[flag]);
        assert_eq!(o.status.code(), Some(0));
        assert_eq!(stdout(&o), format!("new {}\n", env!("CARGO_PKG_VERSION")));
    }
}

// 8. `brandnew` behaves like `new` and names itself in help.
#[test]
fn brandnew_is_the_same_command() {
    let s = Sandbox::new();
    let o = s.run(BRANDNEW, &["a/b.txt", "c/"]);
    assert_eq!(o.status.code(), Some(0), "stderr: {}", stderr(&o));
    assert_eq!(stdout(&o), "created a/b.txt\ncreated c/\n");
    assert!(is_empty_file(&s.path("a/b.txt")));

    let o = s.run(BRANDNEW, &["--help"]);
    assert!(
        stdout(&o).contains("Usage: brandnew"),
        "stdout: {}",
        stdout(&o)
    );
}
