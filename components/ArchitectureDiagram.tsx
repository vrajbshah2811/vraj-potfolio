import type { CaseStudyNode } from "@/lib/project-case-studies";

export function ArchitectureDiagram({
  nodes,
  label,
  compact = false,
}: {
  nodes: CaseStudyNode[];
  label: string;
  compact?: boolean;
}) {
  return (
    <ol className={compact ? "case-flow case-flow-compact" : "case-flow"} aria-label={label}>
      {nodes.map((node, index) => (
        <li className="case-flow-node" key={`${node.title}-${index}`}>
          <span className="case-flow-index">{String(index + 1).padStart(2, "0")}</span>
          <strong>{node.title}</strong>
          <span>{node.detail}</span>
        </li>
      ))}
    </ol>
  );
}
