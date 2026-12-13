import { lazy, memo, Suspense, useState } from "react";
import { useProfileStatus, type ProfileStatus } from "../data/status";
import { renderStatusIcon } from "../lib/statusIcons";

const StatusTicketModal = lazy(() => import("./StatusTicketModal"));

interface StatusBadgeProps {
  customStatus?: ProfileStatus;
  className?: string;
  disableModal?: boolean;
}

export default memo(function StatusBadge({ customStatus, className = "", disableModal = false }: StatusBadgeProps) {
  const [storedStatus] = useProfileStatus();
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const status = customStatus ?? storedStatus;
  const hasEmoji = Boolean(status.emoji?.trim());
  const hasMessage = Boolean(status.message?.trim());

  if (!hasEmoji && !hasMessage) return null;

  const content = (
    <>
      {hasEmoji && renderStatusIcon(status.emoji, 14, "status-chip-icon")}
      {hasMessage && <span>{status.message}</span>}
    </>
  );

  if (disableModal) return <span className={`status-chip ${className}`}>{content}</span>;

  return (
    <>
      <button
        type="button"
        className={`status-chip ${className}`}
        aria-label={`Status: ${[status.emoji, status.message].filter(Boolean).join(" ")}. Send an inquiry.`}
        onClick={() => setTicketModalOpen(true)}
      >
        {content}
      </button>
      {ticketModalOpen && (
        <Suspense fallback={null}>
          <StatusTicketModal open onClose={() => setTicketModalOpen(false)} />
        </Suspense>
      )}
    </>
  );
});
