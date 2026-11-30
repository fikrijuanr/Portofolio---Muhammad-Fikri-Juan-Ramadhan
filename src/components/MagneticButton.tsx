import React, { useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  href,
  children,
  variant = 'primary',
  className = '',
  onClick,
  type = 'button',
  ...rest
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * 0.16;
    const dy = (e.clientY - cy) * 0.16;
    setOffset({
      x: Math.max(-7, Math.min(7, dx)),
      y: Math.max(-7, Math.min(7, dy)),
    });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const baseStyles =
    'inline-flex items-center justify-center gap-2.5 rounded-lg text-sm font-medium transition-all duration-150 ease-out whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B9CFF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#090B0F] min-h-[44px]';

  const variantStyles = {
    primary:
      'bg-[#8B9CFF] text-[#090B0F] font-semibold px-6 py-3 hover:bg-[#9FADFF] shadow-[0_8px_24px_rgba(139,156,255,0.22)]',
    secondary:
      'bg-[#171C25] text-[#F1F3F6] border border-white/12 px-5 py-3 hover:border-[#53D6BB]/60 hover:bg-[#1C222D]',
    ghost:
      'text-[#9AA4B2] hover:text-[#F1F3F6] px-4 py-3 hover:bg-white/[0.04]',
  }[variant];

  const transformStyle: React.CSSProperties = prefersReducedMotion
    ? {}
    : {
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      };

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={transformStyle}
        className={`${baseStyles} ${variantStyles} ${className}`}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={transformStyle}
      className={`${baseStyles} ${variantStyles} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
