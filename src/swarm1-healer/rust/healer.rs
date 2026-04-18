//! Healer swarm — Rust worker (stub).
//!
//! Responsibilities when implemented:
//!   * Parse source files with `tree-sitter` and `rust-analyzer` IPC.
//!   * Emit structured diagnostics identical in shape to the TS `Diagnostic`
//!     type in `../healer.ts`.
//!   * Apply auto-fixes, run tests, and report back to the orchestrator.
//!
//! The browser panel currently runs a pure-TypeScript heuristic linter so the
//! UX works offline. When this worker comes online it exposes a gRPC endpoint
//! at `tcp://127.0.0.1:50051` consumed by the hub via WASM bindings.

pub fn diagnose(_source: &str) -> Vec<String> {
    Vec::new()
}

pub fn auto_heal(source: &str) -> String {
    source.to_string()
}
