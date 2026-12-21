use proptest::prelude::*;

/// One path component: a few short names that meet often, names of every allowed
/// length, non-ASCII, ".", "..", "" (gives "//"), or a name too long for any file
/// system, which fails after the parents before it were created.
pub fn component() -> impl Strategy<Value = String> {
    // No letters after "f": Windows reserves names like "con" and "nul".
    let char = || prop_oneof![prop::char::range('a', 'f'), prop::char::range('0', '9')];

    prop_oneof![
        6 => prop::sample::select(vec!["a", "b", "c"]).prop_map(String::from),
        4 => prop::collection::vec(char(), 1..8).prop_map(String::from_iter),
        1 => prop::collection::vec(char(), 1..=255).prop_map(String::from_iter),
        2 => prop::sample::select(vec!["файл", "📄", "ü", "日本", "a b", "x.txt"])
            .prop_map(String::from),
        2 => Just(".".to_string()),
        3 => Just("..".to_string()),
        1 => Just(String::new()),
        1 => prop::sample::select(vec![256, 300]).prop_map(|len| "n".repeat(len)),
    ]
}
