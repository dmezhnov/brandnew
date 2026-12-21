use std::{
    env,
    io::{self, Write},
};

/// Builds the C runtime of Visual C++ into msvc programs, except for the part that Windows has.
fn main() -> io::Result<()> {
    let mut out = io::stdout();
    let features = env::var("CARGO_CFG_TARGET_FEATURE").unwrap_or_default();
    let is_msvc = env::var("CARGO_CFG_TARGET_ENV").is_ok_and(|env| env == "msvc");
    let is_static = features.split(',').any(|feature| feature == "crt-static");

    writeln!(out, "cargo:rerun-if-changed=build.rs")?;

    if is_msvc && !is_static {
        for arg in [
            "/NODEFAULTLIB:msvcrt.lib",
            "/NODEFAULTLIB:vcruntime.lib",
            "/NODEFAULTLIB:libucrt.lib",
            "/DEFAULTLIB:libcmt.lib",
            "/DEFAULTLIB:libvcruntime.lib",
            "/DEFAULTLIB:ucrt.lib",
        ] {
            writeln!(out, "cargo:rustc-link-arg={arg}")?;
        }
    }

    Ok(())
}
