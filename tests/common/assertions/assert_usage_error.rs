use crate::common::command::brandnew::BRANDNEW;
use crate::common::command::new::NEW;
use crate::common::command::stderr::stderr;
use crate::common::command::stdout::stdout;
use crate::common::files::sandbox::Sandbox;

/// Asserts that both commands reject the arguments and create nothing.
pub fn assert_usage_error(args: &[&str], reason: &str) {
    for name in [NEW, BRANDNEW] {
        let s = Sandbox::new();
        let o = s.run(name, args);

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
