type LogoProps = {
  className?: string;
};

export function Logo({ className = "" }: LogoProps) {
  return (
    <div className={`brand-mark ${className}`}>
      <span className="brand-mark-dot" aria-hidden />
      <span className="brand-word">The Barber Hub</span>
    </div>
  );
}
