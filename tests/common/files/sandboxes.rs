use super::sandbox::Sandbox;
use crate::common::command::brandnew::BRANDNEW;
use crate::common::command::new::NEW;

/// A sandbox for each command: a test runs both and cannot make a sandbox for only one.
pub fn sandboxes() -> impl Iterator<Item = Sandbox> {
    [NEW, BRANDNEW].into_iter().map(Sandbox::new)
}
