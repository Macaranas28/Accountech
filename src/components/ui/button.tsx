import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-sm hover:bg-gold-500 hover:shadow-gold active:scale-[0.99]',
        gold: 'bg-primary text-primary-foreground shadow-sm hover:bg-gold-500 hover:shadow-gold active:scale-[0.99]',
        navy: 'bg-[#1F2937] text-white shadow-sm hover:bg-[#1F2937]',
        iris: 'bg-gold-700 text-white shadow-sm hover:bg-gold-800',
        outline: 'border border-gold-200 bg-white text-foreground hover:bg-gold-50 hover:border-gold-300',
        secondary: 'bg-gold-100 text-gold-800 hover:bg-gold-200',
        ghost: 'text-foreground hover:bg-gold-50 hover:text-gold-800',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
        link: 'text-gold-700 underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        default: 'h-9.5 px-4 py-2',
        sm: 'h-8 px-3 text-xs rounded-md',
        lg: 'h-11 px-6 text-sm rounded-xl',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = 'Button';
