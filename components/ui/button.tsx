import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        sell: 'bg-red-100/15 text-red-100 shadow-xs hover:bg-red-100/20 disabled:bg-opacity-50 disabled:cursor-not-allowed',
        buy: 'bg-green-100/15 text-green-100 shadow-xs hover:bg-green-100/20 disabled:bg-opacity-50 disabled:cursor-not-allowed',
        red: 'bg-red-100/90 text-background shadow-xs hover:bg-red-100 disabled:cursor-not-allowed',
        redText:
          'bg-inherit px-0! py-0! text-red-100 shadow-none hover:brightness-125 hover:bg-inherit disabled:cursor-not-allowed',
        grayText: `bg-inherit px-0! py-0! text-slate-500 shadow-none hover:text-slate-50 hover:bg-inherit disabled:cursor-not-allowed [&&_svg:not([class*='text-'])]:text-slate-500 [&&:hover_svg:not([class*='text-'])]:text-slate-50`,
        green:
          'bg-green-100/90 text-background shadow-xs hover:bg-green-100 disabled:cursor-not-allowed',
        blue: 'bg-brand-primary/15 text-brand-primary shadow-xs hover:bg-brand-primary/25 disabled:cursor-not-allowed border border-brand-primary/5 hover:border-brand-primary/10',
        default:
          'bg-brand-primary/80 text-slate-50 shadow-xs hover:bg-brand-primary/90 disabled:bg-opacity-50 disabled:cursor-not-allowed',
        destructive:
          'bg-red-500/10 border border-red-500/5 text-red-500 shadow-xs hover:bg-red-500/15 hover:border-red-500/10 disabled:cursor-not-allowed',
        outline:
          'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 disabled:cursor-not-allowed',
        secondary:
          'bg-white-300 border border-white-100 text-secondary-foreground shadow-xs hover:bg-white/8 hover:border-white-100 disabled:cursor-not-allowed',
        ghost:
          'border border-transparent hover:bg-white-100 hover:text-accent-foreground dark:hover:bg-white-100 disabled:cursor-not-allowed',
        link: 'text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed',
        text: `p-0! h-[unset]! text-brand-primary hover:brightness-120 disabled:text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed [&&_svg:not([class*='text-'])]:text-brand-primary`,
        icon: 'bg-transparent border-none px-0! py-0! has-[>svg]:px-0!',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 rounded-lg gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-lg px-6 has-[>svg]:px-4',
        icon: 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
