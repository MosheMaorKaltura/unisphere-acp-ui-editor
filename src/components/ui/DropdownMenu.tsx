import React, { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';

export interface DropdownMenuItem {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
  variant?: 'default' | 'danger';
  disabled?: boolean;
}

export interface DropdownMenuProps {
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
  className?: string;
  buttonClassName?: string;
  children?: React.ReactNode;
}

/**
 * Accessible DropdownMenu component matching Figma KMC design
 * - Opens on click of trigger button
 * - Closes on outside click or Escape key
 * - Keyboard navigation support
 * - Full ARIA support for accessibility
 */
export const DropdownMenu = React.forwardRef<HTMLDivElement, DropdownMenuProps>(
  ({ items, align = 'right', className, buttonClassName, children }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const menuId = React.useId();

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node) &&
          buttonRef.current &&
          !buttonRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
          buttonRef.current?.focus();
        }
      };

      if (isOpen) {
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
      }

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleEscape);
      };
    }, [isOpen]);

    const handleItemClick = (item: DropdownMenuItem) => {
      if (!item.disabled) {
        item.onClick();
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent, item: DropdownMenuItem) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleItemClick(item);
      }
    };

    return (
      <div className={clsx('relative inline-block', className)} ref={ref}>
        {/* Trigger Button */}
        {children ? (
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-haspopup="true"
            aria-controls={menuId}
            className={buttonClassName}
          >
            {children}
          </button>
        ) : (
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-haspopup="true"
            aria-controls={menuId}
            aria-label="More actions"
            className={clsx(
              'inline-flex items-center justify-center',
              'h-8 w-8 rounded-kmc',
              'text-tone-3 hover:text-tone-1 hover:bg-gray-100',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1',
              buttonClassName
            )}
          >
            {/* Three dots icon */}
            <svg
              className="h-5 w-5"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          </button>
        )}

        {/* Dropdown Menu */}
        {isOpen && (
          <div
            ref={dropdownRef}
            id={menuId}
            role="menu"
            aria-orientation="vertical"
            className={clsx(
              'absolute z-50 mt-2 w-56',
              'bg-white rounded-kmc shadow-kmc border border-gray-200',
              'py-1',
              'focus:outline-none',
              {
                'right-0': align === 'right',
                'left-0': align === 'left',
              }
            )}
          >
            {items.map((item, index) => (
              <button
                key={index}
                role="menuitem"
                type="button"
                onClick={() => handleItemClick(item)}
                onKeyDown={(e) => handleKeyDown(e, item)}
                disabled={item.disabled}
                className={clsx(
                  'w-full flex items-center gap-3 px-4 py-2.5',
                  'text-left text-[14px] font-lato',
                  'transition-colors duration-150',
                  {
                    // Default variant
                    'text-tone-1 hover:bg-gray-50':
                      item.variant !== 'danger' && !item.disabled,
                    // Danger variant (red)
                    'text-red-600 hover:bg-red-50':
                      item.variant === 'danger' && !item.disabled,
                    // Disabled state
                    'text-tone-3 cursor-not-allowed opacity-50': item.disabled,
                    // Focus state
                    'focus:outline-none focus:bg-gray-100':
                      !item.disabled && item.variant !== 'danger',
                    'focus:outline-none focus:bg-red-50':
                      !item.disabled && item.variant === 'danger',
                  }
                )}
              >
                {item.icon && (
                  <span className="flex-shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
);

DropdownMenu.displayName = 'DropdownMenu';

export default DropdownMenu;
