import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
        // ---- Game styles (Nachos Christmas palette) ----
        // Main call to action: a chunky gold "key" with a pressable lip.
        festive:
          "bg-linear-to-b from-[#ffd970] to-gold font-extrabold tracking-wide text-[#2b1b00] shadow-[0_4px_0_#a8771c,0_10px_22px_rgba(243,193,74,0.28)] hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_6px_0_#a8771c,0_14px_26px_rgba(243,193,74,0.34)] active:not-aria-[haspopup]:translate-y-[3px] active:shadow-[0_1px_0_#a8771c,0_4px_10px_rgba(243,193,74,0.2)]",
        // Same pressable shape in green, for "Mark answered".
        success:
          "bg-linear-to-b from-[#7bf0ac] to-ok font-extrabold tracking-wide text-[#05230e] shadow-[0_4px_0_#2a9a5a,0_10px_22px_rgba(78,222,140,0.22)] hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_6px_0_#2a9a5a,0_14px_26px_rgba(78,222,140,0.28)] active:not-aria-[haspopup]:translate-y-[3px] active:shadow-[0_1px_0_#2a9a5a]",
        // Quiet secondary action on the dark board.
        soft:
          "border-line bg-board-bg-2/80 text-ink-soft shadow-[0_2px_8px_rgba(0,0,0,0.2)] backdrop-blur-sm hover:border-ink-soft/60 hover:bg-raised hover:text-ink",
        // Gold-tinted secondary (Leaderboard).
        gold:
          "border-gold/55 bg-gold/[0.08] text-gold shadow-[0_2px_8px_rgba(0,0,0,0.2)] hover:border-gold hover:bg-gold/[0.16]",
        // Cranberry-tinted secondary (Reset).
        danger:
          "border-cranberry/60 bg-cranberry/[0.08] text-cranberry-soft shadow-[0_2px_8px_rgba(0,0,0,0.2)] hover:border-cranberry-soft hover:bg-cranberry/[0.18] hover:text-[#ff8a80]",
        // Solid cranberry for a confirmed destructive action.
        "danger-solid": "bg-cranberry font-bold text-white hover:bg-cranberry-soft",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
        md: "h-10 gap-2 rounded-xl px-4 text-[14.5px] [&_svg:not([class*='size-'])]:size-4",
        xl: "h-13 gap-2 rounded-xl px-8 text-[17px] [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
