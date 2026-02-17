import { forwardRef, InputHTMLAttributes } from 'react';
import clsx from 'clsx';

interface FormCheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  helpText?: string;
  error?: string;
}

const FormCheckbox = forwardRef<HTMLInputElement, FormCheckboxProps>(
  ({ label, helpText, error, className, ...props }, ref) => {
    return (
      <div className="relative flex items-start">
        <div className="flex h-6 items-center">
          <input
            ref={ref}
            type="checkbox"
            className={clsx(
              'h-4 w-4 rounded border-gray-300 text-primary-600',
              'focus:ring-primary-600 disabled:cursor-not-allowed disabled:opacity-50',
              error && 'border-red-300',
              className
            )}
            {...props}
          />
        </div>
        <div className="ml-3 text-sm leading-6">
          <label className="font-medium text-gray-900">{label}</label>
          {helpText && <p className="text-gray-500">{helpText}</p>}
          {error && <p className="text-red-600 mt-1">{error}</p>}
        </div>
      </div>
    );
  }
);

FormCheckbox.displayName = 'FormCheckbox';

export default FormCheckbox;
