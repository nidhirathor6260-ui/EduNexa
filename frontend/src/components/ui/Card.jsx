export default function Card({
  children,
  className = '',
  padding = 'p-6 sm:p-8',
}) {
  return (
    <div
      className={[
        'bg-[#FFFDF7] border border-[#E5E0D5] rounded-2xl',
        'shadow-[0_8px_24px_-6px_rgba(37,38,34,0.06),0_2px_6px_-2px_rgba(37,38,34,0.03)]',
        padding,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
