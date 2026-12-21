use std::iter;

/// This many random characters, none after "f": Windows reserves names like "con".
pub fn letters(len: usize) -> String {
    iter::repeat_with(|| fastrand::digit(16))
        .take(len)
        .collect()
}
