export const RUST_ITEM: RegExp =
    /^(?:pub(?:\([^)]*\))? )?(?:(?:default|async|const|unsafe|extern(?: "[^"]*")?) )*(?:fn|struct|enum|union|trait|type|const|static(?: mut)?|macro_rules!) (?:r#)?(\w+)/;
