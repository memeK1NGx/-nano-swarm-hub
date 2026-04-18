// Nano-Swarm Hub — Rust execution entry point (stub).
//
// The web dashboard in this repo runs as a static SPA. This file is kept as the
// canonical "execution engine" entry point for when a native Rust orchestrator
// is added (it would dispatch jobs to the Python/Go/Zig swarm workers and to
// the FPGA execution backend described in docs/architecture.md).
//
// Until then this is a no-op that exits cleanly so `cargo run` works for CI.

fn main() {
    println!("nano-swarm-hub: orchestrator stub (see src/swarm1-healer/rust/healer.rs)");
}
