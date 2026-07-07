interface Props {
  nombre: string;
  color: string;
  size?: "sm" | "md" | "lg";
}

export function AvatarChip({ nombre, color, size = "md" }: Props) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-11 w-11 text-sm",
    lg: "h-16 w-16 text-xl"
  };
  const initial = nombre.trim().charAt(0).toUpperCase();

  return (
    <div
      className={`flex items-center justify-center rounded-full font-display font-semibold text-paper shrink-0 ${sizes[size]}`}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {initial}
    </div>
  );
}
