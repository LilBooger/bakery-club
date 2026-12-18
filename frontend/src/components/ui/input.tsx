import * as React from 'react';
import { cn } from '@/lib/utils';

const field =
  'w-full min-w-0 rounded-md border-2 border-input bg-paper px-3.5 py-3 text-base text-ink transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/70 focus-visible:border-burgundy focus-visible:shadow-[0_0_0_4px_var(--pink)] focus-visible:outline-none aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-50';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return <input type={type} data-slot="input" className={cn(field, 'min-h-12', className)} {...props} />;
}

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return <textarea data-slot="textarea" className={cn(field, 'min-h-32 resize-y', className)} {...props} />;
}

function NativeSelect({ className, ...props }: React.ComponentProps<'select'>) {
  return <select data-slot="native-select" className={cn(field, 'min-h-12 appearance-auto', className)} {...props} />;
}

export { Input, Textarea, NativeSelect };
