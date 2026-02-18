import { ButtonHTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

/**
 * Accessible Button component matching Figma KMC design
 * - Primary: #006EFA background with white text
 * - Secondary/Outline: White background with #CCC border
 * - Height: 34px (medium)
 * - Border radius: 3px
 * - Font: Lato Bold 14px
 * - Fully accessible with proper focus indicators and ARIA attributes
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading = false, className, children, type = 'button', disabled, ...props }, ref) => {
    const isDisabled = disabled || loading;

    const baseStyles =
      'inline-flex items-center justify-center gap-1 rounded-kmc font-bold font-lato transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      // Primary button - Figma design: #006EFA background, white text
      primary:
        'bg-primary text-white hover:bg-primary-dark active:bg-primary-700 focus:ring-primary',
      // Outline/Secondary button - Figma design: white bg, #CCC border, #333 text
      secondary:
        'bg-white text-tone-1 border border-tone-4 hover:bg-gray-50 active:bg-gray-100 focus:ring-primary',
      outline:
        'bg-white text-tone-1 border border-tone-4 hover:bg-gray-50 active:bg-gray-100 focus:ring-primary',
      // Danger button
      danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus:ring-red-500',
      // Ghost button - no background
      ghost: 'text-tone-1 hover:bg-gray-100 active:bg-gray-200 focus:ring-primary',
    };

    const sizes = {
      // Small: 32px height
      sm: 'h-8 px-2 text-[12px] gap-0.5',
      // Medium: 34px height - Figma standard
      md: 'h-[34px] px-2 text-[14px]',
      // Large: 40px height
      lg: 'h-10 px-3 text-[14px]',
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading}
        aria-disabled={isDisabled}
        className={clsx(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin -ml-1 mr-1 h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
