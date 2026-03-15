import * as React from "react"
import { Link as RouterLink, LinkProps as RouterLinkProps } from "react-router-dom"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/utils/cn"

const linkVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "text-dental-700 hover:text-dental-800 hover:underline",
        underline: "text-primary underline underline-offset-4 hover:text-primary/80",
        button: "bg-dental-700 text-primary-foreground hover:bg-dental-800",
        secondary: "text-secondary-foreground hover:text-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        destructive: "text-destructive hover:text-destructive/90",
      },
      size: {
        default: "h-auto px-0 py-0",
        sm: "h-9 rounded-md px-3 text-sm",
        md: "h-10 px-4 py-2",
        lg: "h-11 rounded-md px-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface InternalLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof linkVariants> {
  to: string
  external?: false
}

interface ExternalLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof linkVariants> {
  href: string
  external: true
  target?: string
  rel?: string
}

type LinkProps = InternalLinkProps | ExternalLinkProps

const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  (props, ref) => {
    const { className, variant, size, external, ...rest } = props

    if (external) {
      const { href, target = "_blank", rel = "noopener noreferrer", ...externalProps } = rest as ExternalLinkProps
      return (
        <a
          ref={ref}
          href={href}
          target={target}
          rel={rel}
          className={cn(linkVariants({ variant, size, className }))}
          {...externalProps}
        />
      )
    }

    const { to, ...internalProps } = rest as InternalLinkProps
    return (
      <RouterLink
        ref={ref as React.Ref<HTMLAnchorElement>}
        to={to}
        className={cn(linkVariants({ variant, size, className }))}
        {...internalProps}
      />
    )
  }
)

Link.displayName = "Link"

export { Link, linkVariants }
export type { LinkProps, InternalLinkProps, ExternalLinkProps }
