// Builder swarm — Go worker (stub).
//
// This package would expose a concurrent code-generation service consumed by
// the hub. The real implementation:
//   * Parses prompts into a canonical FieldSpec slice.
//   * Renders React/SQL/Go/JSON-Schema targets via `text/template`.
//   * Streams results over gRPC back to the orchestrator.
//
// The in-browser panel (`BuilderPanel.tsx`) runs the same logic in TypeScript
// so users can try the flow without a backend running.

package builder

type FieldSpec struct {
	Name     string   `json:"name"`
	Label    string   `json:"label"`
	Type     string   `json:"type"`
	Required bool     `json:"required"`
	Enum     []string `json:"enum,omitempty"`
}

// Parse returns the field specs inferred from a natural-language prompt.
func Parse(_ string) []FieldSpec {
	return nil
}
