import * as React from 'react'

type SeparatorProps = React.HTMLAttributes<HTMLHRElement> & {
  orientation?: 'horizontal' | 'vertical'
  decorative?: boolean
}

const Separator = React.forwardRef<HTMLHRElement, SeparatorProps>(
  ({ className = '', orientation = 'horizontal', decorative = true, ...props }, ref) => (
  <hr
    ref={ref}
    role={decorative ? 'none' : 'separator'}
    aria-orientation={decorative ? undefined : orientation}
    className={`shrink-0 border-0 bg-stone-200 ${orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px'} ${className}`}
    {...props}
  />
))
Separator.displayName = 'Separator'

export { Separator }
