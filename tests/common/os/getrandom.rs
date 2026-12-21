use std::{fs::File, io::Read, slice};

/// The function of glibc 2.25 that the random seed of proptest calls on SPARC, for the
/// older glibc the programs support there: fills the buffer from /dev/urandom.
#[unsafe(no_mangle)]
extern "C" fn getrandom(buf: *mut u8, len: usize, _flags: u32) -> isize {
    let dest = unsafe { slice::from_raw_parts_mut(buf, len) };

    match File::open("/dev/urandom").and_then(|mut file| file.read_exact(dest)) {
        Ok(()) => len.cast_signed(),
        Err(_) => -1,
    }
}
