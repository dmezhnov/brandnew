use std::time::{Duration, Instant};

use proptest::{prelude::*, test_runner::TestRunner};

/// Checks random values for this long, but at least 64 of them: a slow machine checks
/// fewer, not longer. Returns their number.
pub fn run_for<S: Strategy>(
    time: Duration,
    strategy: &S,
    check: impl Fn(S::Value) -> Result<(), TestCaseError>,
) -> u32 {
    const BATCH: u32 = 16;
    let start = Instant::now();
    let mut checked: u32 = 0;

    while checked < 64 || start.elapsed() < time {
        let mut runner = TestRunner::new(ProptestConfig {
            cases: BATCH,
            failure_persistence: None,
            max_shrink_iters: 10_000,
            max_shrink_time: 60_000,
            ..ProptestConfig::default()
        });

        if let Err(e) = runner.run(strategy, &check) {
            panic!("{e}");
        }

        checked = checked.saturating_add(BATCH);
    }

    checked
}
