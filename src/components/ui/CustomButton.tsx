
import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  asChild?: boolean;
  href?: string;
  to?: string;
}

const CustomButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      asChild = false,
      href,
      to,
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      primary: 'bg-techlink-cyan text-white hover:shadow-button hover:bg-opacity-90',
      secondary: 'bg-techlink-blue text-white hover:bg-opacity-90',
      outline: 'bg-transparent border border-techlink-cyan text-techlink-cyan hover:bg-techlink-cyan/10',
      ghost: 'bg-transparent text-techlink-cyan hover:bg-techlink-cyan/10'
    };

    const sizeClasses = {
      sm: 'text-sm px-3 py-1.5 rounded-md',
      md: 'px-5 py-2 rounded-lg',
      lg: 'text-lg px-6 py-3 rounded-lg'
    };

    const classes = cn(
      'inline-flex items-center justify-center font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-techlink-cyan/40 disabled:opacity-70 disabled:pointer-events-none',
      variantClasses[variant],
      sizeClasses[size],
      isLoading && 'opacity-90 pointer-events-none',
      className
    );

    if (href) {
      return (
        <a href={href} className={classes}>
          {leftIcon && <span className="mr-2">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="ml-2">{rightIcon}</span>}
        </a>
      );
    }

    if (to) {
      return (
        <Link to={to} className={classes}>
          {leftIcon && <span className="mr-2">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="ml-2">{rightIcon}</span>}
        </Link>
      );
    }

    return (
      <button ref={ref} className={classes} disabled={isLoading} {...props}>
        {isLoading ? (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        ) : leftIcon ? (
          <span className="mr-2">{leftIcon}</span>
        ) : null}
        {children}
        {!isLoading && rightIcon && <span className="ml-2">{rightIcon}</span>}
      </button>
    );
  }
);

CustomButton.displayName = 'CustomButton';

export default CustomButton;
