use proptest::prelude::*;

/// The length a path is padded to, if any: from one byte to more than any system
/// accepts, and the lengths around the limits of BSD and macOS, Linux and Windows.
pub fn path_len() -> impl Strategy<Value = Option<usize>> {
    prop_oneof![
        24 => Just(None),
        3 => (1_usize..300).prop_map(Some),
        2 => (300_usize..5_000).prop_map(Some),
        1 => (5_000_usize..33_000).prop_map(Some),
        3 => (prop::sample::select(vec![1_024_usize, 4_096, 32_767]), -2_isize..=2)
            .prop_map(|(limit, offset)| Some(limit.saturating_add_signed(offset))),
    ]
}
