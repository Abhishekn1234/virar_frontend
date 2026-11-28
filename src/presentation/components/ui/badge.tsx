import * as React from 'react'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline'
}

function Badge({ className = '', variant = 'default', ...props }: BadgeProps) {
  const variantClass = {
    default: 'border-transparent bg-green-900 text-white',
    secondary: 'border-transparent bg-stone-100 text-stone-800',
    destructive: 'border-transparent bg-red-700 text-white',
    outline: 'border-stone-300 text-stone-800',
  }[variant]
  return <div className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${variantClass} ${className}`} {...props} />
}

export { Badge }
