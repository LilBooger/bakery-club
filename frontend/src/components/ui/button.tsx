import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// shadcn/ui Button – Varianten an die baked-club-Marke angepasst (Pillenform, harte Versatzschatten).
const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-transparent font-bold leading-none no-underline transition-[transform,background-color,box-shadow,color] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-[1.1em] [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-burgundy-2',
        cream: 'bg-cream text-burgundy shadow-sticker-pink hover:shadow-[6px_6px_0_var(--pink)]',
        outline: 'border-current bg-transparent hover:bg-current/10',
        pink: 'border-burgundy bg-pink text-burgundy hover:bg-pink-soft',
        ghost: 'hover:bg-pink-soft hover:translate-y-0',
        link: 'h-auto rounded-none border-0 font-semibold text-burgundy underline underline-offset-[3px] hover:translate-y-0',
      },
      size: {
        default: 'min-h-11 px-6 py-3 text-base',
        sm: 'min-h-11 px-4 py-2 text-[.92rem]',
        lg: 'min-h-14 px-8 py-4 text-[1.05rem]',
        icon: 'size-11 p-0',
        inline: 'min-h-0 p-0 text-sm',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
