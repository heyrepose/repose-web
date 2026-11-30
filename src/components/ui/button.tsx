import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 text-sm font-semibold transition-all duration-200 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        primary:
          "rounded-pill bg-primary text-surface hover:shadow-[0_6px_16px_rgba(38,74,46,0.28)] min-h-[52px] px-6",
        secondary:
          "rounded-pill bg-accent-soft text-primary hover:brightness-95 min-h-[52px] px-6",
        outline:
          "rounded-pill border-[1.5px] border-primary bg-transparent text-primary hover:bg-tint min-h-[52px] px-6",
        ghost:
          "rounded-pill bg-transparent text-text hover:bg-tint min-h-[44px] px-4",
        soft: "rounded-pill bg-surface text-primary border border-primary hover:bg-accent-soft min-h-[52px] px-6",
      },
      size: {
        default: "",
        sm: "min-h-[44px] px-4 text-xs",
        lg: "min-h-[56px] px-8 text-base",
        icon: "h-11 w-11 min-h-0 rounded-full p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = "Button";
