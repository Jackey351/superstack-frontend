export const MaskedValue = () => (
  <span className="flex gap-1">
    {[...Array(6)].map((_, i) => (
      <span
        key={i}
        className="inline-block h-1.5 w-1.5 rounded-full bg-white"
        style={{ opacity: 0.8 }}
      />
    ))}
  </span>
);
