export function Logo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 32 32" className="size-9" fill="none" aria-hidden="true">
        <path
          d="M16 8C12.5 5.5 8 5.5 4 7v18c4-1.5 8.500-1.500 12 1 3.500-2.500 8-2.500 12-1V7c-4-1.500-8.500-1.500-12 1Zm0 0v18"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-serif text-xl font-semibold">Biblioteca Alejandría</span>
    </div>
  )
}
