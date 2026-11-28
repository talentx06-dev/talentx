export const BRAND = {
  name: "TalentX",
  tagline: "Talent Development & Placement Portal",
  logo: "/tx-logo.png",
  logoDark: "/tx-logo.png",
  logoLight: "/tx-logo.png",
  logoOriginal: "/tx-logo.png",
};

/** TalentX Student Portal Navigation */
export const PORTAL_NAV_LINKS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Resume Builder", href: "/resume-builder" },
  { label: "Learning Hub", href: "/learning-hub" },
  { label: "Job Opportunities", href: "/jobs" },
  { label: "Placement Tracking", href: "/placements" },
];

export const NAV_LINKS = PORTAL_NAV_LINKS;

/** Legacy fallback list for backward compatibility if needed */
export const NAV_CATEGORIES = [
  { label: "General Skills", href: "/learning-hub#general-skills" },
  { label: "Technical Skills", href: "/learning-hub#technical-skills" },
  { label: "Employability Skills", href: "/learning-hub#employability-skills" },
];

export const ORDER_STATUS_LABEL: Record<string, string> = {
  PLACED: "Placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};
