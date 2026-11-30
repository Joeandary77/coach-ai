import {
  LayoutDashboard,
  Trophy,
  CalendarDays,
  Dumbbell,
  Timer,
  Sparkles,
  Wand2,
  Calendar,
  ClipboardList,
  UserCircle2,
  Settings,
} from "lucide-react";

export type NavGroup = "coaching" | "planning";

export interface NavigationItem {
  title: string;
  shortTitle: string;
  href: string;
  icon: typeof LayoutDashboard;
  group: NavGroup;
}

export const navigationItems: NavigationItem[] = [
  {
    title: "Dashboard",
    shortTitle: "Home",
    href: "/",
    icon: LayoutDashboard,
    group: "coaching",
  },
  {
    title: "Basketball Program",
    shortTitle: "Basketball",
    href: "/basketball-program",
    icon: Trophy,
    group: "coaching",
  },
  {
    title: "Fitness Program",
    shortTitle: "Fitness",
    href: "/fitness-program",
    icon: CalendarDays,
    group: "coaching",
  },
  {
    title: "Live Session",
    shortTitle: "Live",
    href: "/live-session",
    icon: Timer,
    group: "coaching",
  },
  {
    title: "Session Reports",
    shortTitle: "Reports",
    href: "/reports",
    icon: ClipboardList,
    group: "coaching",
  },
  {
    title: "Drill & Exercise Library",
    shortTitle: "Library",
    href: "/exercise-library",
    icon: Dumbbell,
    group: "planning",
  },
  {
    title: "Session Generator",
    shortTitle: "Generator",
    href: "/session-generator",
    icon: Wand2,
    group: "planning",
  },
  {
    title: "Training Calendar",
    shortTitle: "Calendar",
    href: "/calendar",
    icon: Calendar,
    group: "planning",
  },
  {
    title: "AI Coach",
    shortTitle: "AI Coach",
    href: "/ai-coach",
    icon: Sparkles,
    group: "planning",
  },
  {
    title: "Coach Profile",
    shortTitle: "Profile",
    href: "/login",
    icon: UserCircle2,
    group: "planning",
  },
  {
    title: "Settings",
    shortTitle: "Settings",
    href: "/settings",
    icon: Settings,
    group: "planning",
  },
];

export const mobileNavigationItems = navigationItems.filter((item) =>
  ["/", "/basketball-program", "/live-session", "/reports"].includes(item.href)
);

export const mobileMoreItems = navigationItems.filter((item) =>
  [
    "/exercise-library",
    "/session-generator",
    "/calendar",
    "/ai-coach",
    "/settings",
  ].includes(item.href)
);
