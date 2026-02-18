import React from 'react';
import clsx from 'clsx';

export interface FormSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helpText?: string;
  options: FormSelectOption[];
  placeholder?: string;
  containerClassName?: string;
}

/**
 * Accessible FormSelect component matching Figma KMC design
 * - White background with #CCC border
 * - Border radius: 3px
 * - Height: 34px
 * - Font: Lato Bold 14px
 * - Custom dropdown arrow
 * - Full ARIA support for screen readers
 */
export const FormSelect = React.forwardRef<HTMLSelectElement, FormSelectProps>(
  (
    {
      label,
      error,
      helpText,
      options,
      placeholder,
      className,
      containerClassName,
      required,
      disabled,
      ...props
    },
    ref
  ) => {
    const selectId = props.id || React.useId();
    const helpTextId = helpText ? `${selectId}-help` : undefined;
    const errorId = error ? `${selectId}-error` : undefined;

    // Combine aria-describedby with help text and error
    const ariaDescribedby = [
      props['aria-describedby'],
      helpText && !error ? helpTextId : undefined,
      error ? errorId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

    return (
      <div className={clsx('w-full', containerClassName)}>
        {label && (
          <label
            htmlFor={selectId}
            className="block text-tone-1 text-[14px] font-bold font-lato mb-1.5"
          >
            {label}
            {required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={ariaDescribedby}
            aria-required={required}
            className={clsx(
              'w-full h-[34px] px-2 py-2 pr-8',
              'bg-white border border-tone-4 rounded-kmc',
              'text-[14px] font-bold font-lato text-tone-1',
              'appearance-none cursor-pointer',
              'transition-colors duration-150',
              'focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary',
              {
                'border-red-500 focus:border-red-500 focus:ring-red-500': error,
                'bg-gray-100 cursor-not-allowed opacity-60': disabled,
                'text-tone-3': !props.value || props.value === '',
              },
              className
            )}
            disabled={disabled}
            {...props}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
          {/* Custom dropdown arrow */}
          <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none" aria-hidden="true">
            <svg
              className={clsx('h-2.5 w-2.5', {
                'text-tone-3': disabled,
                'text-tone-1': !disabled,
              })}
              fill="currentColor"
              viewBox="0 0 10 10"
            >
              <path d="M0 2.3L1 1.3L5 5.3L9 1.3L10 2.3L5 7.3L0 2.3Z" />
            </svg>
          </div>
        </div>
        {helpText && !error && (
          <p id={helpTextId} className="mt-1 text-sm text-tone-3 font-lato">
            {helpText}
          </p>
        )}
        {error && (
          <p id={errorId} className="mt-1 text-sm text-red-500 font-lato" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

FormSelect.displayName = 'FormSelect';

export default FormSelect;
