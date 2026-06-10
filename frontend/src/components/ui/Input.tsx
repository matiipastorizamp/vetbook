interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const inputId = id || label.toLowerCase().replace(/\s/g, '-')
  return (
    <div className="relative">
      <input
        id={inputId}
        className={`peer w-full px-4 pt-6 pb-2 rounded-btn border ${error ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : 'border-gray-200 focus:border-primary focus:ring-primary/20'} bg-white text-text-primary placeholder-transparent focus:outline-none focus:ring-2 transition-colors text-sm ${className}`}
        placeholder={label}
        {...props}
      />
      <label
        htmlFor={inputId}
        className="absolute left-4 top-2 text-xs font-medium text-text-secondary peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:text-text-secondary peer-focus:top-2 peer-focus:text-xs peer-focus:text-primary transition-all pointer-events-none"
      >
        {label}
      </label>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
