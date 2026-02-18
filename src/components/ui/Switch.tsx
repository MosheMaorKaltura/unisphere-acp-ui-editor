import React from 'react';
import clsx from 'clsx';

export interface SwitchProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: 'small' | 'large';
  id?: string;
  name?: string;
  label?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  className?: string;
}

/**
 * Accessible Switch/Toggle component matching Figma KMC design
 * - Large: 44x24px (default)
 * - Small: 32x18px
 * - Active: #006EFA background with white handle
 * - Inactive: #BDBDBD background with white handle
 * - Fully accessible with ARIA attributes and keyboard support
 */
export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      checked = false,
      onChange,
      disabled = false,
      size = 'large',
      id,
      name,
      label,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      className,
    },
    ref
  ) => {
    const switchId = id || React.useId();
    const labelId = label ? `${switchId}-label` : undefined;

    const handleClick = () => {
      if (!disabled && onChange) {
        onChange(!checked);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (!disabled && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        if (onChange) {
          onChange(!checked);
        }
      }
    };

    const isLarge = size === 'large';
    const isSmall = size === 'small';

    // Determine aria-label strategy
    const effectiveAriaLabel = ariaLabel || (!label && !ariaLabelledby ? 'Toggle switch' : undefined);
    const effectiveAriaLabelledby = ariaLabelledby || labelId;

    return (
      <div className={clsx('inline-flex items-center gap-2', className)}>
        <input
          ref={ref}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          disabled={disabled}
          id={switchId}
          name={name}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={effectiveAriaLabel}
          aria-labelledby={effectiveAriaLabelledby}
          aria-describedby={ariaDescribedby}
          aria-disabled={disabled}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          className={clsx(
            'relative inline-flex items-center rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
            {
              // Large size (44x24px)
              'h-6 w-11': isLarge,
              // Small size (32x18px)
              'h-[18px] w-8': isSmall,
              // Active state - primary blue background
              'bg-primary': checked && !disabled,
              // Inactive state - gray background with border
              'bg-gray-400 border border-gray-400': !checked && !disabled,
              // Disabled state
              'opacity-50 cursor-not-allowed': disabled,
              'cursor-pointer': !disabled,
            }
          )}
        >
          <span
            aria-hidden="true"
            className={clsx(
              'inline-block rounded-full bg-white shadow-sm transform transition-transform duration-200 ease-in-out',
              // Size
              isLarge && 'h-5 w-5',
              isSmall && 'h-3.5 w-3.5',
              // Position based on size and checked state
              isLarge && checked && 'translate-x-[22px]',
              isLarge && !checked && 'translate-x-[2px]',
              isSmall && checked && 'translate-x-[14px]',
              isSmall && !checked && 'translate-x-[2px]'
            )}
          />
        </button>
        {label && (
          <label
            id={labelId}
            htmlFor={switchId}
            className="text-[15px] font-lato text-tone-1 cursor-pointer select-none"
            onClick={(e) => {
              e.preventDefault();
              handleClick();
            }}
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

Switch.displayName = 'Switch';

export default Switch;
