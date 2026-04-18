# Nano-Swarm Hub

A React + TypeScript dashboard that surfaces four coordinated "swarm" modules —
**Healer**, **Builder**, **Math Core**, and **UI/UX Core** — behind a single
GPU-accelerated control plane.

> This repo is the **software** side of the Nano-Swarm Hub spec. The parts of the
> spec that are *not* software (physical dust-particle-sized nano-swarms, Xilinx
> VU13P FPGA clusters, on-device GrapheneOS deployment, Monero/Kovri/Tor routing
> for "untraceable" operation, Wyoming-DAO / Singapore legal structuring) are
> intentionally **out of scope** here — see [What is and isn't
> implemented](#what-is-and-isnt-implemented).

---

## Swarms

| # | Swarm       | Tech (target)              | What the UI does today                                                                 |
| - | ----------- | -------------------------- | -------------------------------------------------------------------------------------- |
| 1 | **Healer**  | Rust + Python              | Pastes source code, runs a heuristic linter, shows severity-coded diagnostics, applies auto-fixes. |
| 2 | **Builder** | Go + Zig                   | Parses a natural-language prompt into a `FieldSpec[]`, generates a live React form plus JSON-Schema / SQL / Go emitters. |
| 3 | **Math Core** | SymPy (via Pyodide)       | In-browser quadratic / linear solver plus on-demand Pyodide + SymPy for symbolic algebra, calculus, and series. Switchable "Sacred Geometry" mode renders Flower of Life, Metatron's Cube, Sri Yantra, Vesica Piscis, the five Platonic solids, and a golden spiral in Three.js. |
| 4 | **UI/UX Core** | React + Three.js         | GPU particle field for all 4 swarms, live palette preview, Recharts telemetry (activity area chart + p50/p99 latency line chart). |

---

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **3D / GPU:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Animation:** GSAP (typewriter header, timeline sequencing)
- **Icons:** Lucide React
- **Charts:** Recharts
- **Math:** KaTeX + `react-katex` for rendering; Pyodide + SymPy for symbolic evaluation
- **State:** Zustand
- **Container:** Multi-stage Docker → nginx:alpine
- **Orchestration:** Kubernetes manifests (Deployment, Service, Ingress, HPA)

---

## Getting started

```bash
npm install
npm run dev         # http://localhost:5173
npm run lint
npm run typecheck
npm run build
npm run preview
```

Build output lands in `dist/`.

### Docker

```bash
docker build -t nano-swarm-hub:local .
docker run --rm -p 8080:8080 nano-swarm-hub:local
open http://localhost:8080
```

### Kubernetes

```bash
kubectl apply -f kubernetes/namespace.yaml
kubectl apply -f kubernetes/
```

The bundled manifests include an HPA scaling 2–10 replicas on 70% CPU and an
nginx Ingress with cert-manager annotations. Update `kubernetes/ingress.yaml`
with your own hostname before applying.

### IPFS

See [`ipfs/README.md`](ipfs/README.md) for the release-publishing workflow.

---

## Project layout

```
nano-swarm-hub/
├── src/
│   ├── swarm1-healer/        # Diagnostics panel (TS) + Rust/Python worker stubs
│   ├── swarm2-builder/       # Form/schema generator (TS) + Go/Zig worker stubs
│   ├── swarm3-math-core/     # SymPy bridge + sacred-geometry visualizer
│   ├── swarm4-ui-ux/         # Three.js visuals + Recharts telemetry
│   ├── components/           # Layout, panel header, swarm visualizer
│   ├── state/                # Zustand store
│   ├── utils/                # Shared helpers (logger, cn)
│   ├── types/                # Ambient module declarations
│   └── main.rs               # Rust orchestrator stub (entry point when a native binary is added)
├── docker/                   # nginx config for the runtime image
├── kubernetes/               # Deployment, Service, Ingress, HPA
├── ipfs/                     # Release-pinning workflow + placeholder pinset
├── Dockerfile                # Multi-stage build (node → nginx)
├── .github/workflows/ci.yml  # Lint + typecheck + build on every PR
├── package.json
└── README.md
```

---

## What is and isn't implemented

### Shipped in this PR

- [x] Vite + React + TypeScript + Tailwind dashboard with 4 swarm panels
- [x] Healer: heuristic linter with severity-coded diagnostics and auto-fixes
- [x] Builder: prompt → `FieldSpec[]` parser + React form / JSON Schema / SQL / Go emitters + live form preview
- [x] Math Core: in-browser solver (quadratic / linear / numeric), on-demand Pyodide + SymPy, 6 sacred-geometry constructions
- [x] UI/UX Core: Three.js particle swarm field, palette previewer, Recharts telemetry
- [x] Multi-stage Dockerfile and nginx runtime config
- [x] Kubernetes manifests (Namespace, Deployment, Service, HPA, Ingress)
- [x] GitHub Actions CI (lint + typecheck + build)

### Intentionally stubbed (interfaces only)

These match the spec's target languages but are **not active services** — the
browser panels cover the same functionality in TypeScript so the UX works without
them.

- `src/main.rs` — native Rust orchestrator entry point
- `src/swarm1-healer/rust/healer.rs` — Rust healer worker
- `src/swarm1-healer/python/healer.py` — Python healer worker
- `src/swarm2-builder/go/builder.go` — Go concurrent code-gen service
- `src/swarm2-builder/zig/builder.zig` — Zig memory-safe primitives
- `src/swarm3-math-core/python/sympy_bridge.py` — server-side SymPy worker

### Explicitly out of scope (not built)

These items from the original spec were deliberately skipped. Most are hardware,
legal, or non-software concerns; some raise issues this project won't take on.

- **Physical dust-particle-sized nano-swarms** — nanotechnology, not software.
  The hub visualises four logical swarms; it does not manufacture hardware.
- **Xilinx VU13P FPGA / ASIC cluster execution** — no such hardware is
  available to the project. Interfaces are stubbed where an FPGA backend would
  dispatch jobs.
- **Pixel 10 / GrapheneOS on-device deployment** — the app is a mobile-friendly
  PWA that runs fine in Vanadium on GrapheneOS but the repo does not build or
  flash device images.
- **Mathematica** — proprietary and not redistributable. SymPy via Pyodide
  covers the symbolic-computation surface.
- **Monero / Kovri / Tor "undetectable" / "below surveillance flags" / "no KYC"
  / "untraceable" privacy-evasion layer**, plus the associated arbitrage-profit
  monetisation model. This project is not a vehicle for evading KYC,
  surveillance, or tracing of financial activity. Standard privacy hardening
  (HTTPS, client-side encryption, local-first storage, no third-party
  telemetry) is on the table; an evasion layer is not.
- **Wyoming DAO + Singapore offshore structuring** — legal work, not code.

---

## Contributing

PRs welcome. Run `npm run lint && npm run typecheck && npm run build` before
opening one; CI runs the same three checks.

## License

MIT.
