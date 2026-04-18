"""Math Core — SymPy bridge (stub for server-side use).

The browser panel runs SymPy fully in-process via Pyodide (see `sympy.ts`).
This file mirrors the same API for a future server-side worker that can handle
heavier topology / Grobner / symbolic-integration workloads than the browser
WebAssembly sandbox allows.
"""

from __future__ import annotations

try:
    import sympy as sp
except ImportError:  # pragma: no cover - sympy is an optional dependency here
    sp = None  # type: ignore[assignment]


def evaluate(expression: str) -> dict[str, str]:
    """Evaluate a SymPy expression and return {'result', 'latex'}."""
    if sp is None:
        return {"result": "sympy not installed", "latex": ""}
    x, y, z = sp.symbols("x y z")
    env = {"x": x, "y": y, "z": z, "sp": sp, "sin": sp.sin, "cos": sp.cos}
    if "=" in expression and "==" not in expression:
        lhs, rhs = expression.split("=", 1)
        eq = sp.Eq(eval(lhs, env), eval(rhs, env))  # noqa: S307 - trusted, local
        solution = sp.solve(eq)
        return {"result": str(solution), "latex": sp.latex(solution)}
    value = eval(expression, env)  # noqa: S307 - trusted, local
    return {"result": str(value), "latex": sp.latex(value)}


if __name__ == "__main__":
    print(evaluate("x**2 - 5*x + 6 = 0"))
