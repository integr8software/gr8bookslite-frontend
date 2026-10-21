export type AppTimelineEvent = {
  label: string;
  detail: string;
};

export function AppTimeline({ title, events }: { title: string; events: AppTimelineEvent[] }) {
  return (
    <div className="min-w-0">
      <h3 className="mb-3 border-b border-skyblue/40 pb-2 text-sm font-semibold text-skyblue">{title}</h3>
      <ol className="grid gap-3">
        {events.map((event, index) => (
          <li key={`${event.label}-${index}`} className="flex gap-2 text-xs">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-skyblue/40 text-[10px] font-semibold text-skyblue">
              {index + 1}
            </span>
            <span className="min-w-0">
              <span className="block font-medium text-darknavy">{event.label}</span>
              <span className="block text-darknavy/60">{event.detail}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
