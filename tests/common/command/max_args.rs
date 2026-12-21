use super::most_args::MOST_ARGS;
use super::new::NEW;
use super::run_command::run_command;
use crate::common::files::sandbox::Sandbox;

/// How many times "./" fits into one command line, a hundredth or two less than the
/// system starts a command with, at most `MOST_ARGS`: the limit varies a little from run
/// to run. `--version` makes the command read all its arguments and create nothing.
pub fn max_args(s: &Sandbox) -> usize {
    let fits = |n: usize| {
        run_command(s.command(NEW).arg("--version").args(vec!["./"; n])).is_ok_and(|o| {
            assert_ne!(o.status.code(), Some(101), "a panic with {n} arguments");
            o.status.success()
        })
    };
    let (mut low, mut high): (usize, usize) = (1, MOST_ARGS);

    while low < high && fits(low.saturating_mul(2).min(high)) {
        low = low.saturating_mul(2).min(high);
    }

    high = high.min(low.saturating_mul(2));

    while high.abs_diff(low) > low.div_euclid(100) {
        let middle = low.midpoint(high);

        if fits(middle) {
            low = middle;
        } else {
            high = middle;
        }
    }

    low.saturating_sub(low.div_ceil(100))
}
