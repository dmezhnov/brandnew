/// The largest number up to `high` that passes; `low` does, and above one that fails no
/// other passes.
pub fn largest(mut low: usize, mut high: usize, passes: impl Fn(usize) -> bool) -> usize {
    while low < high {
        let middle = low.midpoint(high.saturating_add(1));

        if passes(middle) {
            low = middle;
        } else {
            high = middle.saturating_sub(1);
        }
    }

    low
}
