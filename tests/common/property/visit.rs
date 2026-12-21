use std::{env, fs, path::Path};

/// Adds everything below `dir`, a path inside `root`, to `found`: its path parts and
/// whether it is a directory. Outside Windows it steps down to `dir` from `root`, since
/// the whole path can be over the limit; Windows has a low limit for the current
/// directory instead.
pub fn visit(root: &Path, dir: &[String], found: &mut Vec<(Vec<String>, bool)>) {
    let listing = if cfg!(windows) {
        fs::read_dir(root.join(dir.join("/")))
    } else {
        env::set_current_dir(root).unwrap();
        dir.iter().for_each(|d| env::set_current_dir(d).unwrap());
        fs::read_dir(".")
    };
    let mut entries: Vec<(String, bool)> = listing
        .unwrap()
        .map(|e| e.unwrap())
        .map(|e| {
            let name = e.file_name().into_string().unwrap();

            (name, e.file_type().unwrap().is_dir())
        })
        .collect();

    entries.sort();

    for (name, is_dir) in entries {
        let path = [dir, &[name]].concat();

        found.push((path.clone(), is_dir));

        if is_dir {
            visit(root, &path, found);
        }
    }
}
