export const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/capabilities", label: "Capability Map" },
  { href: "/trace", label: "Architecture Trace" },
  { href: "/citizen-view", label: "Citizen View" },
  { href: "/enforcement", label: "Enforcement" },
] as const;

export type NavHref = (typeof navLinks)[number]["href"] | "/";
