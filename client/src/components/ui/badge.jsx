import { cva } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-sm px-2 py-0.5 font-atkinson text-sm',
  {
    variants: {
      variant: {
        bay: 'bg-safety-mark text-night-ink',
        stamp: 'border-2 border-stamp-red text-stamp-red',
        score: 'bg-tube-green/15 text-tube-green',
      },
    },
    defaultVariants: {
      variant: 'bay',
    },
  },
)

function Badge({ className, variant, ...props }) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
