use crate::common::command::stderr::stderr;
use crate::common::command::stdout::stdout;
use crate::common::files::sandboxes::sandboxes;

/// Asserts that both commands reject the arguments and create nothing.
pub fn assert_usage_error(args: &[&str], reason: &str) {
    for s in sandboxes() {
        let name = s.name;
        let o = s.run(args);

        assert_eq!(o.status.code(), Some(2), "{args:?}");
        assert_eq!(
            stderr(&o),
            format!("error: {reason}\n\nUsage: {name} <PATH>...\n\nFor more information, try '--help'.\n"),
            "{args:?}"
        );
        assert_eq!(stdout(&o), "", "{args:?}");
        assert!(s.entries().is_empty(), "{args:?}");
    }
}
