import {
  LayoutDashboard,
  Trophy,
  CalendarDays,
  Dumbbell,
  Timer,
  Wand2,
  Calendar,
  Users,
  ClipboardList,
  Settings,
} from "lucide-react";

export type NavGroup = "court" | "programs" | "admin";

export interface NavigationItem {
  title: string;
  shortTitle: string;
  description: string;
  href: string;
  icon: typeof LayoutDashboard;
  group: NavGroup;
}

export const navigationItems: NavigationItem[] = [
  {
    title: "Dashboard",
    shortTitle: "Home",
    description: "Today's overview, quick actions, and upcoming sessions",
    href: "/",
    icon: LayoutDashboard,
    group: "court",
  },
  {
    title: "Live Session",
    shortTitle: "Live",
    description: "Run block timers and on-court session flow",
    href: "/live-session",
    icon: Timer,
    group: "court",
  },
  {
    title: "Basketball Program",
    shortTitle: "Basketball",
    description: "60m court curriculum by age group and week",
    href: "/basketball-program",
    icon: Trophy,
    group: "programs",
  },
  {
    title: "Fitness Program",
    shortTitle: "Fitness",
    description: "30m post-practice conditioning and bodyweight circuits",
    href: "/fitness-program",
    icon: CalendarDays,
    group: "programs",
  },
  {
    title: "Session Generator",
    shortTitle: "Generator",
    description: "Build custom 60m, 30m, or 90m practice plans",
    href: "/session-generator",
    icon: Wand2,
    group: "programs",
  },
  {
    title: "Drill & Exercise Library",
    shortTitle: "Library",
    description: "Browse drills, progressions, and coaching cues",
    href: "/exercise-library",
    icon: Dumbbell,
    group: "programs",
  },
  {
    title: "Training Calendar",
    shortTitle: "Calendar",
    description: "Weekly schedule and Saturday combined blocks",
    href: "/calendar",
    icon: Calendar,
    group: "admin",
  },
  {
    title: "Roster & Attendance",
    shortTitle: "Roster",
    description: "Manage player categories and track session attendance",
    href: "/roster",
    icon: Users,
    group: "admin",
  },
  {
    title: "Session Reports",
    shortTitle: "Reports",
    description: "Post-practice logs, checklists, and player notes",
    href: "/reports",
    icon: ClipboardList,
    group: "admin",
  },
  {
    title: "Settings",
    shortTitle: "Settings",
    description: "Academy preferences and account configuration",
    href: "/settings",
    icon: Settings,
    group: "admin",
  },
];

export const mobileNavigationItems = navigationItems.filter((item) =>
  ["/", "/live-session", "/basketball-program", "/session-generator"].includes(
    item.href
  )
);

export const mobileMoreItems = navigationItems.filter(
  (item) => !mobileNavigationItems.some((primary) => primary.href === item.href)
);
