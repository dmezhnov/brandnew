/// The path of a directory without the "/" and "/." at its end: "d" for "d/./".
pub fn trim_dots(mut text: &str) -> &str {
    while let Some(shorter) = text.strip_suffix('/').or_else(|| text.strip_suffix("/.")) {
        text = shorter;
    }

    text
}
