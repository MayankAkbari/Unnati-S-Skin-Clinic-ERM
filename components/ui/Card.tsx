import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
}

export default function Card({ children, className = '', onClick, hoverEffect = false }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-glass-sm transition duration-300 ${
        hoverEffect ? 'hover:-translate-y-1 hover:shadow-glass-md hover:border-primary/50 cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
