interface SpinnerProps {
  size?: "sm" | "md";
  className?: string;
}

const sizeClasses = {
  sm: "h-8 w-8 border-2",
  md: "h-10 w-10 border-2",
} as const;

export function Spinner({ size = "sm", className = "" }: SpinnerProps) {
  return (
    <div
      className={`animate-spin rounded-full border-green-600 border-t-transparent ${sizeClasses[size]} ${className}`}
      aria-label="Loading"
    />
  );
}
