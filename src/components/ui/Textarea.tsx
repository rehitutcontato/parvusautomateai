import React from 'react';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, className = '', id, ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={textareaId} className="text-[12px] font-medium text-[var(--fg-2)] select-none">
            {label}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          className={`w-full p-3 rounded-md bg-[var(--bg-0)] border text-[16px] sm:text-[14px] text-[var(--fg-1)] placeholder:text-[var(--fg-4)] transition-all duration-150 outline-none resize-y ${
            error
              ? 'border-[var(--err)] focus:shadow-[0_0_0_1px_var(--bg-0),0_0_0_3px_rgba(242,85,90,.35)]'
              : 'border-[var(--line-2)] hover:border-[var(--line-3)] focus:border-[var(--fg-3)] focus:shadow-[var(--ring)]'
          } disabled:opacity-40 disabled:pointer-events-none ${className}`}
          {...props}
        />
        {error ? (
          <p className="text-[12px] text-[var(--err)]">{error}</p>
        ) : hint ? (
          <p className="text-[12px] text-[var(--fg-3)]">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
