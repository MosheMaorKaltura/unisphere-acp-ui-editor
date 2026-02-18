import { forwardRef, InputHTMLAttributes, useId } from 'react';
import clsx from 'clsx';

interface FormCheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  helpText?: string;
  error?: string;
}

/**
 * Accessible FormCheckbox component matching Figma KMC design
 * - Border radius: 3px
 * - Primary color: #006EFA when checked
 * - Font: Lato 14px
 * - Full ARIA support for screen readers
 */
const FormCheckbox = forwardRef<HTMLInputElement, FormCheckboxProps>(
  ({ label, helpText, error, className, id, ...props }, ref) => {
    const generatedId = useId();
    const checkboxId = id || generatedId;
    const helpTextId = helpText ? `${checkboxId}-help` : undefined;
    const errorId = error ? `${checkboxId}-error` : undefined;

    // Combine aria-describedby with help text and error
    const ariaDescribedby = [
      props['aria-describedby'],
      helpText && !error ? helpTextId : undefined,
      error ? errorId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

    return (
      <div className="relative flex items-start">
        <div className="flex h-5 items-center">
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={ariaDescribedby}
            className={clsx(
              'h-4 w-4 rounded-sm border-tone-4 text-primary cursor-pointer',
              'focus:ring-1 focus:ring-primary focus:ring-offset-1',
              'disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150',
              error && 'border-red-500',
              className
            )}
            {...props}
          />
        </div>
        <div className="ml-3 text-sm">
          <label
            htmlFor={checkboxId}
            className="font-bold font-lato text-[14px] text-tone-1 cursor-pointer"
          >
            {label}
          </label>
          {helpText && (
            <p id={helpTextId} className="text-[14px] font-lato text-tone-3 mt-1">
              {helpText}
            </p>
          )}
          {error && (
            <p id={errorId} className="text-[14px] font-lato text-red-500 mt-1" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    );
  }
);

FormCheckbox.displayName = 'FormCheckbox';

export default FormCheckbox;
