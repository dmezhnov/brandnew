//! Proves a CI job tests the binary of its own target, not the host build.
//!
//! CI sets BRANDNEW_EXPECT_OS and BRANDNEW_EXPECT_ARCH from
//! `rustc --print cfg --target <triple>` (target_os, target_arch) when it
//! BUILDS the tests; they are baked in at compile time, so nothing has to pass
//! them into a VM or an emulator that runs the tests. The test compares them
//! with the platform the test binary was built for. Without the variables (a
//! local `mise test`) it only prints the platform.

use std::env;

/// Compares the platform of the test binary with the one CI expects, if it names one.
#[test]
fn runs_on_the_expected_target() {
    let actual = (env::consts::OS, env::consts::ARCH);

    println!("platform: os={} arch={}", actual.0, actual.1);

    match (
        option_env!("BRANDNEW_EXPECT_OS"),
        option_env!("BRANDNEW_EXPECT_ARCH"),
    ) {
        (Some(os), Some(arch)) => assert_eq!(
            (os, arch),
            actual,
            "the test binary is not built for the target this job tests"
        ),
        (None, None) => {}
        _ => panic!("set both BRANDNEW_EXPECT_OS and BRANDNEW_EXPECT_ARCH, or neither"),
    }
}
