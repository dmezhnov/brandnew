use std::io::ErrorKind;

use crate::texts::TEXTS;

/// The reason for an error of the system that needs no look at the path; nothing for a
/// kind that these errors do not have, or that stable Rust cannot name.
pub(crate) fn kind_reason(kind: ErrorKind) -> Option<&'static str> {
    Some(match kind {
        ErrorKind::NotFound => TEXTS.path_not_found,
        ErrorKind::NotADirectory => TEXTS.part_not_a_directory,
        ErrorKind::AlreadyExists => TEXTS.already_exists,
        ErrorKind::PermissionDenied => TEXTS.permission_denied,
        ErrorKind::StorageFull => TEXTS.no_space,
        ErrorKind::QuotaExceeded => TEXTS.quota_exceeded,
        ErrorKind::ReadOnlyFilesystem => TEXTS.read_only,
        ErrorKind::TooManyLinks => TEXTS.too_many_directories,
        ErrorKind::ResourceBusy => TEXTS.in_use,
        ErrorKind::Unsupported => TEXTS.not_supported,
        ErrorKind::OutOfMemory => TEXTS.no_memory,
        ErrorKind::StaleNetworkFileHandle
        | ErrorKind::NotConnected
        | ErrorKind::HostUnreachable
        | ErrorKind::NetworkUnreachable
        | ErrorKind::NetworkDown
        | ErrorKind::TimedOut => TEXTS.no_network,
        _ => return None,
    })
}

#[cfg(test)]
mod tests {
    use std::io::ErrorKind;

    use super::kind_reason;

    /// Each kind has its own text.
    #[test]
    fn kinds_have_their_texts() {
        let network = "the network disk does not respond";

        for (kind, reason) in [
            (ErrorKind::NotFound, "path not found"),
            (
                ErrorKind::NotADirectory,
                "a part of the path is not a directory",
            ),
            (ErrorKind::AlreadyExists, "already exists"),
            (ErrorKind::PermissionDenied, "permission denied"),
            (ErrorKind::StorageFull, "no space left on the disk"),
            (ErrorKind::QuotaExceeded, "disk quota exceeded"),
            (
                ErrorKind::ReadOnlyFilesystem,
                "the file system is read-only",
            ),
            (
                ErrorKind::TooManyLinks,
                "too many directories inside one directory",
            ),
            (ErrorKind::ResourceBusy, "the path is in use"),
            (
                ErrorKind::Unsupported,
                "the file system does not support this",
            ),
            (ErrorKind::OutOfMemory, "not enough memory"),
            (ErrorKind::StaleNetworkFileHandle, network),
            (ErrorKind::NotConnected, network),
            (ErrorKind::HostUnreachable, network),
            (ErrorKind::NetworkUnreachable, network),
            (ErrorKind::NetworkDown, network),
            (ErrorKind::TimedOut, network),
        ] {
            assert_eq!(kind_reason(kind), Some(reason), "{kind:?}");
        }

        assert_eq!(kind_reason(ErrorKind::Other), None);
    }
}
