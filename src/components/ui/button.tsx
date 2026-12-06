import { forwardRef } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const variants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-[13px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-accent-fg hover:bg-accent/90',
        secondary: 'border border-border bg-raised text-fg hover:bg-border/60',
        outline: 'border border-border bg-transparent text-fg hover:bg-raised',
        ghost: 'text-muted hover:bg-raised hover:text-fg',
        danger: 'border border-bad/30 bg-bad/10 text-bad hover:bg-bad/20',
        link: 'text-accent hover:underline px-0 h-auto',
      },
      size: { sm: 'h-7 px-2.5 text-xs', md: 'h-8 px-3', lg: 'h-9 px-4', icon: 'h-8 w-8', 'icon-sm': 'h-7 w-7' },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
)
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof variants> { asChild?: boolean }
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild, ...p }, ref) => {
  const C = asChild ? Slot : 'button'
  return <C ref={ref} className={cn(variants({ variant, size }), className)} {...p} />
})
Button.displayName = 'Button'
