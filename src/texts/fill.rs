/// Puts the values into the text: `{name}` is replaced by the value of that name. Braces
/// inside a value stay as they are.
pub(crate) fn fill(text: &str, values: &[(&str, &str)]) -> String {
    let mut parts = text.split('{');
    let mut filled: String = parts.next().unwrap_or_default().to_string();

    for part in parts {
        let found: Option<(&str, &str)> = part.split_once('}').and_then(|(name, rest)| {
            let (_, value) = values.iter().find(|(n, _)| *n == name)?;

            Some((*value, rest))
        });

        if let Some((value, rest)) = found {
            filled.push_str(value);
            filled.push_str(rest);
        } else {
            filled.push('{');
            filled.push_str(part);
        }
    }

    filled
}

#[cfg(test)]
mod tests {
    use super::fill;

    /// Values go to their names, in any order, and are not searched for names themselves.
    #[test]
    fn values_replace_their_names() {
        let values = [("path", "{reason}"), ("reason", "{path} {")];

        assert_eq!(
            fill("{reason}: {path}, {path}", &values),
            "{path} {: {reason}, {reason}"
        );
        assert_eq!(fill("no names", &values), "no names");
        assert_eq!(fill("{other} { {path", &values), "{other} { {path");
    }
}
