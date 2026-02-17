import { forwardRef, TextareaHTMLAttributes } from 'react';
import clsx from 'clsx';

interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helpText?: string;
}

const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
  ({ label, error, helpText, required, className, ...props }, ref) => {
    return (
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
          {required && <span className="text-red-600 ml-1">*</span>}
        </label>
        <textarea
          ref={ref}
          className={clsx(
            'block w-full rounded-kmc shadow-sm text-sm px-3 py-2',
            'border border-gray-300 focus:border-primary-500 focus:ring-1 focus:ring-primary-500',
            'transition-colors placeholder:text-gray-400',
            'disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
            className
          )}
          {...props}
        />
        {helpText && !error && <p className="mt-1.5 text-xs text-gray-600">{helpText}</p>}
        {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
      </div>
    );
  }
);

FormTextarea.displayName = 'FormTextarea';

export default FormTextarea;
