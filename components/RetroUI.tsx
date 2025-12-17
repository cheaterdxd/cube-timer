import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'neutral';
  icon?: React.ReactNode;
}

export const RetroButton: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'neutral', 
  className = '', 
  icon,
  ...props 
}) => {
  const baseStyle = "flex items-center justify-center gap-2 px-6 py-3 font-bold border-2 border-retro-dark rounded-xl transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none hover:-translate-y-1 hover:shadow-retro disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-retro-accent text-white shadow-retro",
    secondary: "bg-retro-secondary text-retro-dark shadow-retro",
    danger: "bg-red-500 text-white shadow-retro",
    neutral: "bg-white text-retro-dark shadow-retro",
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {icon}
      {children}
    </button>
  );
};

export const RetroCard: React.FC<{ children: React.ReactNode; className?: string; title?: string }> = ({ children, className = '', title }) => {
  return (
    <div className={`bg-white border-2 border-retro-dark rounded-2xl p-6 shadow-retro ${className}`}>
      {title && <h3 className="text-xl font-bold mb-4 border-b-2 border-retro-dark pb-2">{title}</h3>}
      {children}
    </div>
  );
};

export const RetroInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => {
  return (
    <input 
      className="w-full px-4 py-3 bg-retro-bg border-2 border-retro-dark rounded-xl focus:outline-none focus:ring-2 focus:ring-retro-secondary font-medium"
      {...props}
    />
  );
};
