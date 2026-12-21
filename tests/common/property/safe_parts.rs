/// Drops the components that would lead out of the sandbox: a ".." with nothing left
/// to leave, `depth` levels below it, and an empty first one, which makes a relative
/// path absolute. On Cygwin also a ".." after a name too long for a file system: there
/// stat and lstat of one such path contradict each other.
pub fn safe_parts(parts: Vec<String>, mut depth: usize) -> Vec<String> {
    let mut safe = Vec::new();
    let mut is_too_long = false;

    for part in parts {
        is_too_long |= part.len() > 255;

        match part.as_str() {
            "" if safe.is_empty() => continue,
            ".." if depth == 0 => continue,
            ".." if is_too_long && cfg!(target_os = "cygwin") => continue,
            ".." => depth = depth.saturating_sub(1),
            "" | "." => {}
            _ => depth = depth.saturating_add(1),
        }

        safe.push(part);
    }

    if safe.is_empty() {
        safe.push(".".to_string());
    }

    safe
}
