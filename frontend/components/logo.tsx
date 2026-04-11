export default function Logo({ light = false }: { light?: boolean }) {
  const accent = "#25be5f";

  return (
    <div className="flex flex-col leading-none">
      <span
        className={`font-heading text-[1.35rem] tracking-[0.06em] ${
          light ? "text-white" : "text-[#060606]"
        }`}
      >
        Cozy<span style={{ color: accent }}>Stay</span>
      </span>
      <span
        className={`text-[0.5rem] uppercase tracking-[0.3em] mt-0.5 ${
          light ? "text-white/40" : "text-[#060606]/35"
        }`}
      >
        Vacation Rentals
      </span>
    </div>
  );
}
