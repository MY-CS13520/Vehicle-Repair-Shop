import { cva } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-sm font-atkinson text-sm font-medium transition-[transform,opacity,background-color] duration-[140ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-safety-mark disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-[opacity,background-color] motion-reduce:duration-[180ms] motion-reduce:active:scale-100',
  {
    variants: {
      variant: {
        default:
          'bg-[color:var(--shop-ink,#161815)] text-[color:var(--shop-bg,#eef1ec)] hover:opacity-90',
        outline:
          'border border-current/30 bg-transparent text-inherit hover:bg-current/10',
        ghost: 'text-inherit hover:bg-current/10',
        lamp: 'bg-safety-mark text-night-ink hover:bg-safety-mark/90',
      },
      size: {
        default: 'h-9 px-3',
        sm: 'h-8 px-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({ className, variant, size, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
