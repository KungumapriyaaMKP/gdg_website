import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const base =
  "group/button relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-(--duration-base) ease-standard " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring " +
  "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-google-blue text-white hover:bg-google-blue-dark hover:shadow-glow-blue",
  secondary:
    "bg-foreground text-background hover:bg-white hover:shadow-elevated",
  outline:
    "border border-border-strong bg-transparent text-foreground hover:border-foreground-subtle hover:bg-surface-hover",
  ghost: "bg-transparent text-foreground-muted hover:bg-surface-hover hover:text-foreground",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 rounded-full px-4 text-sm",
  md: "h-11 rounded-full px-5 text-sm",
  lg: "h-13 rounded-full px-7 text-base",
};

/** Class generator, reusable for elements that should look like a button. */
export function buttonVariants({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}): string {
  return cn(base, variants[variant], sizes[size], fullWidth && "w-full", className);
}

interface ButtonOwnProps extends ButtonStyleOptions {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children: ReactNode;
}

type NativeButtonProps = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof ButtonOwnProps> & {
    href?: undefined;
  };

type LinkButtonProps = ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, keyof ButtonOwnProps | "href"> & {
    href: string;
    /** Opens in a new tab with safe `rel` attributes. Auto-detected for absolute URLs. */
    external?: boolean;
  };

export type ButtonProps = NativeButtonProps | LinkButtonProps;

function isLinkProps(props: ButtonProps): props is LinkButtonProps {
  return typeof props.href === "string";
}

function Content({ leftIcon, rightIcon, children }: Pick<ButtonOwnProps, "leftIcon" | "rightIcon" | "children">) {
  return (
    <>
      {leftIcon ? <span aria-hidden className="inline-flex shrink-0">{leftIcon}</span> : null}
      <span>{children}</span>
      {rightIcon ? (
        <span
          aria-hidden
          className="inline-flex shrink-0 transition-transform duration-(--duration-base) ease-standard group-hover/button:translate-x-0.5"
        >
          {rightIcon}
        </span>
      ) : null}
    </>
  );
}

/**
 * Polymorphic button: renders a `<button>` by default, a Next.js `<Link>` when
 * `href` is provided, or a plain `<a>` for external URLs.
 */
export function Button(props: ButtonProps) {
  if (isLinkProps(props)) {
    const { variant, size, fullWidth, className, leftIcon, rightIcon, children, href, external, ...rest } = props;
    const classes = buttonVariants({ variant, size, fullWidth, className });
    const isExternal = external ?? /^https?:\/\//.test(href);

    if (isExternal) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...(rest as ComponentPropsWithoutRef<"a">)}>
          <Content leftIcon={leftIcon} rightIcon={rightIcon}>{children}</Content>
        </a>
      );
    }

    return (
      <Link href={href} className={classes} {...rest}>
        <Content leftIcon={leftIcon} rightIcon={rightIcon}>{children}</Content>
      </Link>
    );
  }

  const { variant, size, fullWidth, className, leftIcon, rightIcon, children, type = "button", ...rest } = props;
  return (
    <button type={type} className={buttonVariants({ variant, size, fullWidth, className })} {...rest}>
      <Content leftIcon={leftIcon} rightIcon={rightIcon}>{children}</Content>
    </button>
  );
}
