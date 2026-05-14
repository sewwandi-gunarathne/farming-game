import { ButtonHTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-full font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-4",
  {
    variants: {
      variant: {
        primary:
          "bg-[color:var(--primary-green)] text-white hover:bg-[color:var(--primary-green-hover)] border border-[color:rgba(22,101,52,0.28)] shadow-[0_14px_30px_rgba(34,197,94,0.22)] hover:shadow-[0_18px_40px_rgba(34,197,94,0.28)] focus-visible:ring-[rgba(34,197,94,0.25)]",
        secondary:
          "bg-[color:var(--sun-yellow)] text-[color:var(--text)] hover:bg-[color:var(--sun-yellow-hover)] border border-[color:rgba(146,64,14,0.2)] shadow-[0_14px_30px_rgba(250,204,21,0.22)] hover:shadow-[0_18px_40px_rgba(250,204,21,0.26)] focus-visible:ring-[rgba(250,204,21,0.28)]",
        danger:
          "bg-[#EF4444] text-white hover:bg-[#DC2626] border border-[rgba(220,38,38,0.25)] shadow-[0_14px_30px_rgba(239,68,68,0.18)] hover:shadow-[0_18px_40px_rgba(239,68,68,0.22)] focus-visible:ring-[rgba(239,68,68,0.25)]",
        ghost:
          "bg-transparent text-[color:var(--text)] hover:bg-white/70 border border-transparent hover:border-[color:var(--border)] focus-visible:ring-[rgba(34,197,94,0.2)]",
      },
      size: {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2 text-base",
        lg: "px-6 py-3 text-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";

export default Button;
