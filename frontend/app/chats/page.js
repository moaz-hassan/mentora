import Link from "next/link";
import { MessageSquare, Sparkles } from "lucide-react";

export default function ChatPage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-canvas p-8 text-center text-ink">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-brand-tint text-brand">
        <MessageSquare className="size-8" />
      </div>
      <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-[11px] font-semibold text-brand">
        <Sparkles className="size-3" />
        Socket.io Real-Time Workspace
      </span>
      <h3 className="mb-2 text-xl font-semibold text-ink">
        Select a conversation to start messaging
      </h3>
      <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
        Choose a course channel or direct instructor message from the sidebar to
        continue your discussion.
      </p>
      <Link
        href="/enrollments"
        className="mt-6 inline-flex h-10 items-center rounded-[12px] border border-border bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-brand/50"
      >
        Back to My Learning
      </Link>
    </div>
  );
}
