use proptest::prelude::*;

use super::arg::Arg;
use super::component::component;
use super::current_dir::CURRENT_DIR;
use super::path_len::path_len;
use super::safe_parts::safe_parts;
use super::start::Start;

/// Any path that stays inside the sandbox.
pub fn any_arg() -> impl Strategy<Value = Arg> {
    (
        prop_oneof![
            30 => Just(Start::Current),
            20 => Just(Start::Sandbox),
            1 => Just(Start::Root),
        ],
        prop::collection::vec(component(), 1..7),
        path_len(),
        1_usize..=255,
        any::<bool>(),
    )
        .prop_map(|(start, parts, len, pad, is_dir)| {
            let depth = match start {
                Start::Current => CURRENT_DIR.len(),
                Start::Sandbox | Start::Root => 0,
            };

            Arg {
                start,
                parts: safe_parts(parts, depth),
                len,
                pad,
                is_dir,
            }
        })
}
