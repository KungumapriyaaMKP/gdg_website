import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils/cn";

type ContainerElement = "div" | "section" | "header" | "footer" | "main" | "nav" | "article" | "aside";
export type ContainerSize = "narrow" | "content" | "wide" | "full";

const sizes: Record<ContainerSize, string> = {
  narrow: "max-w-narrow",
  content: "max-w-content",
  wide: "max-w-wide",
  full: "max-w-none",
};

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ContainerElement;
  size?: ContainerSize;
}

/** Horizontally centered, width-constrained wrapper with responsive gutters. */
export function Container({ as: Component = "div", size = "content", className, ...props }: ContainerProps) {
  return <Component className={cn("mx-auto w-full px-gutter sm:px-8", sizes[size], className)} {...props} />;
}
