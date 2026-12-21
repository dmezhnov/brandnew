use std::{
    env,
    path::{self, PathBuf},
};

use super::brandnew::BRANDNEW;
use super::new::NEW;

/// The built binary `name`. First the directory of this test binary: release CI
/// copies the test binary together with `new` and `brandnew` into one directory
/// of a VM or an emulator, where the build-host path does not exist. Otherwise
/// the absolute build-host path that cargo bakes in (local runs, qemu-user).
pub fn binary(name: &str) -> PathBuf {
    let baked = match name {
        NEW => env!("CARGO_BIN_EXE_new"),
        BRANDNEW => env!("CARGO_BIN_EXE_brandnew"),
        other => panic!("unknown binary {other}"),
    };
    // Absolute: Redox gives the path as it was typed, and run() changes directory.
    let beside = env::current_exe()
        .and_then(path::absolute)
        .expect("path of the test binary")
        .with_file_name(format!("{name}{}", env::consts::EXE_SUFFIX));
    let path = if beside.is_file() {
        beside
    } else {
        PathBuf::from(baked)
    };

    assert!(
        path.is_file(),
        "binary {name} not found at {}",
        path.display()
    );
    path
}
