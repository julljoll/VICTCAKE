
import React from 'react';
const Logo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 140 30" fill="currentColor" {...props}>
    <text x="0" y="22" fontFamily="sans-serif" fontSize="24" fontWeight="bold" fill="white">APP</text>
    <text x="50" y="22" fontFamily="sans-serif" fontSize="24" fontWeight="bold" fill="#3B82F6">STORE</text>
  </svg>
);
export default Logo;
