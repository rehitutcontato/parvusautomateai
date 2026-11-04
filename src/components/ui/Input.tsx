import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, icon, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={inputId} className="text-[12px] font-medium text-[var(--fg-2)] select-none">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <span className="absolute left-3 text-[var(--fg-3)] pointer-events-none flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4">
              {icon}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`w-full h-9 rounded-md bg-[var(--bg-0)] border text-[16px] sm:text-[14px] text-[var(--fg-1)] placeholder:text-[var(--fg-4)] transition-all duration-150 outline-none ${
              icon ? 'pl-9 pr-3' : 'px-3'
            } ${
              error
                ? 'border-[var(--err)] focus:shadow-[0_0_0_1px_var(--bg-0),0_0_0_3px_rgba(242,85,90,.35)]'
                : 'border-[var(--line-2)] hover:border-[var(--line-3)] focus:border-[var(--fg-3)] focus:shadow-[var(--ring)]'
            } disabled:opacity-40 disabled:pointer-events-none ${className}`}
            {...props}
          />
        </div>
        {error ? (
          <p className="text-[12px] text-[var(--err)]">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-[var(--fg-3)]">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
