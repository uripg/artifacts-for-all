//! Command groups. Each run() returns Ok(None) when the command is not one of its own.
//! subcmd is the second argument (None when absent or empty), rest everything after it.

pub mod account;
pub mod content;
pub mod live;
pub mod types;
