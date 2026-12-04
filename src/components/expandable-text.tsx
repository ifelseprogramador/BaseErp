"use client";

import { useState, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Texto que fica cortado com "…" quando não cabe e, ao clicar (ou Enter/Espaço),
 * mostra por inteiro; outro clique volta a cortar. Só usar FORA de links e
 * botões (nesses o clique já tem outro significado).
 *
 * `lines` > 1 usa `line-clamp` em vez de uma linha só.
 */
export function ExpandableText({
  as: Tag = "span",
  lines = 1,
  className,
  children,
}: {
  as?: ElementType;
  lines?: number;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const clamp = lines > 1 ? { WebkitLineClamp: lines } : undefined;
  return (
    <Tag
      role="button"
      tabIndex={0}
      aria-expanded={open}
      title={open ? "Clique para recolher" : "Clique para ver o texto completo"}
      onClick={() => setOpen((v) => !v)}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setOpen((v) => !v);
        }
      }}
      style={open ? undefined : clamp}
      className={cn(
        "block min-w-0 cursor-pointer [overflow-wrap:anywhere]",
        open
          ? "whitespace-normal"
          : lines > 1
            ? "[display:-webkit-box] overflow-hidden [-webkit-box-orient:vertical]"
            : "truncate",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
