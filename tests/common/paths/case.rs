use super::answer::Answer;
use super::asked::Asked;
use super::route::Route;

/// One path of a run and the answer to it.
#[derive(Clone)]
pub struct Case {
    pub route: Route,
    pub asked: Asked,
    pub answer: Answer,
}

impl Case {
    /// The line the command must print for the path.
    pub fn line(&self) -> String {
        let path = &self.route.typed.shown;

        match &self.answer {
            Answer::Created => format!("created {path}\n"),
            Answer::Exists => format!("exists  {path}\n"),
            Answer::Failed(reason) => format!("failed  {path}: {reason}\n"),
        }
    }
}
