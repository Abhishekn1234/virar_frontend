import * as React from 'react'

type ButtonVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
type ButtonSize = 'default' | 'sm' | 'lg' | 'icon'

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'default', size = 'default', ...props }, ref) => (
    <button
      ref={ref}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 disabled:pointer-events-none disabled:opacity-50',
        {
          default: 'bg-green-900 text-white shadow-sm hover:bg-green-800',
          destructive: 'bg-red-700 text-white shadow-sm hover:bg-red-600',
          outline: 'border border-stone-300 bg-white text-stone-800 shadow-sm hover:bg-stone-100',
          secondary: 'bg-stone-100 text-stone-800 hover:bg-stone-200',
          ghost: 'text-stone-800 hover:bg-stone-100',
          link: 'text-green-900 underline-offset-4 hover:underline',
        }[variant],
        {
          default: 'h-10 px-4 py-2',
          sm: 'h-9 rounded-md px-3',
          lg: 'h-11 rounded-lg px-8',
          icon: 'h-10 w-10',
        }[size],
        className,
      ].filter(Boolean).join(' ')}
      {...props}
    />
  ),
)
Button.displayName = 'Button'

export { Button }
