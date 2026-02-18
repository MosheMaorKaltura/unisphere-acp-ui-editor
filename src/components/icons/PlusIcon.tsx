import React from 'react';

interface PlusIconProps {
  className?: string;
  size?: number;
}

/**
 * Plus icon matching Figma KMC design
 */
export const PlusIcon: React.FC<PlusIconProps> = ({ className = '', size = 24 }) => (
  <svg
    className={className}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 5V19M5 12H19"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default PlusIcon;
