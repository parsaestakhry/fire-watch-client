import { Flame } from "lucide-react";

export const Navbar = () => {
  const colors = {
    ash: "#0e0d0c",
    char: "#17140f",
    smoke: "#a89f92",
    paper: "#efe6d8",
    ember: "#ff5a1f",
    emberDeep: "#c73e0a",
  };
  return (
    <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Flame size={20} color={colors.ember} fill={colors.ember} />
        <span
          className="text-lg font-semibold tracking-tight"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        >
          EMBER
        </span>
      </div>
      <nav
        className="hidden sm:flex items-center gap-8 text-sm"
        style={{ color: colors.smoke }}
      >
        <a href="#how" className="hover:text-[#efe6d8] transition-colors">
          How it works
        </a>
        <a href="#results" className="hover:text-[#efe6d8] transition-colors">
          Sample output
        </a>
        <a href="#specs" className="hover:text-[#efe6d8] transition-colors">
          Specs
        </a>
      </nav>
      <a
        href="/login"
        className="rounded-full px-5 py-2 text-sm font-medium"
        style={{ background: colors.ember, color: colors.ash }}
      >
        Get Started
      </a>
    </header>
  );
};
