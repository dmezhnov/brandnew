use proptest::prelude::*;

use super::any_arg::any_arg;
use super::arg::Arg;
use crate::common::command::most_args::MOST_ARGS;

/// The paths of one run: mostly a few, sometimes thousands.
pub fn any_args() -> impl Strategy<Value = Vec<Arg>> {
    let short_arg = any_arg().prop_map(|arg| Arg { len: None, ..arg });

    prop_oneof![
        60 => prop::collection::vec(any_arg(), 1..9),
        10 => prop::collection::vec(any_arg(), 1..65),
        1 => prop::collection::vec(short_arg, 1..MOST_ARGS.min(3_000)),
    ]
}
