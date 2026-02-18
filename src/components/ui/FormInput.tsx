import { forwardRef, InputHTMLAttributes, useId } from 'react';
import clsx from 'clsx';

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helpText?: string;
}

/**
 * Accessible FormInput component matching Figma KMC design
 * - White background with #CCC border
 * - Border radius: 3px
 * - Height: 34px
 * - Input text: Lato Regular 15px
 * - Label: Lato Bold 14px
 * - Full ARIA support for screen readers
 */
const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, helpText, required, className, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const helpTextId = helpText ? `${inputId}-help` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    // Combine aria-describedby with help text and error
    const ariaDescribedby = [
      props['aria-describedby'],
      helpText && !error ? helpTextId : undefined,
      error ? errorId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

    return (
      <div>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-[14px] font-bold font-lato text-tone-1 mb-1.5"
          >
            {label}
            {required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={ariaDescribedby}
          aria-required={required}
          className={clsx(
            'block w-full h-[34px] rounded-kmc px-2 py-2',
            'bg-white border border-tone-4',
            'text-[15px] font-lato text-tone-1',
            'transition-colors duration-150 placeholder:text-tone-3',
            'focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary',
            'disabled:bg-gray-100 disabled:text-tone-3 disabled:cursor-not-allowed',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
            className
          )}
          {...props}
        />
        {helpText && !error && (
          <p id={helpTextId} className="mt-1 text-[14px] font-lato text-tone-3">
            {helpText}
          </p>
        )}
        {error && (
          <p id={errorId} className="mt-1 text-[14px] font-lato text-red-500" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

FormInput.displayName = 'FormInput';

export default FormInput;
