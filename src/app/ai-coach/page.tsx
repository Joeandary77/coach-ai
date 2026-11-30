import { AIAssistantPanel } from "@/components/dashboard/ai-assistant-panel";

export default function AICoachPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            AI Coach
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Curriculum-grounded planning for 60m court sessions, 30m fitness, and 90m Saturday blocks.
          </p>
        </div>
      </div>

      <AIAssistantPanel fullPage />
    </div>
  );
}
