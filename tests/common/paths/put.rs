use std::{fs, path::Path};

use super::kind::Kind;
use super::link::link;
use super::text::Text;
use super::world::World;
use crate::common::os::make_socket::make_socket;

/// Puts something of this kind, under a new name, into the directory at this place.
pub fn put(world: &mut World, kind: Kind, dir: &Path) -> Text {
    let name = world.name();
    let place = dir.join(&name.raw);
    let path = world.top.join(&place);
    let top = Path::new("");

    match kind {
        Kind::Directory => {
            fs::create_dir(path).unwrap();

            if fastrand::bool() {
                put(world, Kind::File, &place);
            }
        }
        Kind::File => {
            let text = fastrand::choice(["", "keep me", "строка\n"]).unwrap();

            fs::write(path, text).unwrap();
        }
        Kind::Special => make_socket(&world.top, &path).unwrap(),
        Kind::LinkToDirectory => {
            let target = put(world, Kind::Directory, top);

            link(world, &place, Path::new(&target.raw));
        }
        Kind::LinkToFile => {
            let target = put(world, Kind::File, top);

            link(world, &place, Path::new(&target.raw));
        }
        Kind::LinkToSpecial => {
            let target = put(world, Kind::Special, top);

            link(world, &place, Path::new(&target.raw));
        }
        Kind::BrokenLink => {
            let missing = world.name();

            link(world, &place, Path::new(&missing.raw));
        }
        Kind::LinkToItself => link(world, &place, &place),
    }

    name
}
