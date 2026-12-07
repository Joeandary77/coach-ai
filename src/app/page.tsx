"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";

import { WelcomeBanner } from "@/components/dashboard/welcome-banner";
import { QuickActions } from "@/components/dashboard/quick-actions";

const AGE_GROUPS = [
{
id: "U8",
label: "U8",
title: "Under 8",
focus: "Fun and many touches: first dribble moves, layup steps, simple shooting form, and mostly games.",
image: "/images/categories/u8.jpg",
pos: "object-[50%_20%]",
href: "/basketball-program?group=U8",
},
{
id: "U10",
label: "U10",
title: "Under 10",
focus: "Crossover and between the legs while moving, layups with the correct hand on both sides, shooting form, and bank shots.",
image: "/images/categories/u10.jpg",
pos: "object-[50%_15%]",
href: "/basketball-program?group=U10",
},
{
id: "U12",
label: "U12",
title: "Under 12",
focus: "Moves to beat a defender, finishing through contact, catch-and-shoot footwork, pull-ups, and level-up versions.",
image: "/images/categories/u12-v2.jpg",
pos: "object-[50%_20%]",
href: "/basketball-program?group=U12%20(A)",
},
{
id: "U14-16",
label: "U14-16",
title: "Under 14-16",
focus: "Actions and reactions: cuts, drive reactions, off-ball screens, pick and roll, and defensive reads with skill work every session.",
image: "/images/categories/u14.jpg",
pos: "object-[50%_25%]",
href: "/basketball-program?group=U14-16",
},
];

export default function Home() {
return (
<div className="mx-auto max-w-6xl space-y-6 pb-20">
  <WelcomeBanner />
  <QuickActions />

  <section className="space-y-4">
    <div>
      <h2 className="text-xl font-bold tracking-tight">Age Categories</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        What we focus on with each age group.
      </p>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {AGE_GROUPS.map((g) => (
        <article
          key={g.id}
          className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        >
          <div className="relative h-56 w-full overflow-hidden bg-[#14213D]">
            <Image
              src={g.image}
              alt={g.title}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className={"object-cover " + g.pos + " transition-transform duration-500 group-hover:scale-105"}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14213D] via-[#14213D]/45 to-transparent" />
            <div className="absolute right-4 bottom-3.5 left-4 flex items-center gap-3 text-white">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-primary text-primary-foreground shadow-xs">
                <Users className="h-5 w-5" />
              </div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold leading-none">{g.label}</h3>
                <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {g.title}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {g.focus}
            </p>
            <Link
              href={g.href}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <span>Open Group</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </article>
      ))}
    </div>
  </section>
</div>
);
}
