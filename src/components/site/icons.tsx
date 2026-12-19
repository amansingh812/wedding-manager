/** Small inline icons for the public site. */
const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"
      />
    </svg>
  );
}
export function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {open ? <path {...p} d="M6 6l12 12M18 6 6 18" /> : <path {...p} d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  );
}
export function LinkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path {...p} d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path {...p} d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  );
}
export function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path {...p} d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle {...p} cx="12" cy="12" r="3" />
    </svg>
  );
}
export function WalletIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path {...p} d="M3 7a2 2 0 0 1 2-2h12v4" />
      <path {...p} d="M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2Z" />
      <circle {...p} cx="16" cy="14" r="1.2" />
    </svg>
  );
}
export function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect {...p} x="3" y="5" width="18" height="16" rx="2" />
      <path {...p} d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}
export function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path {...p} d="M4 20h4L19 9l-4-4L4 16v4Z" />
      <path {...p} d="m13.5 6.5 4 4" />
    </svg>
  );
}
export function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle {...p} cx="12" cy="12" r="9" />
      <path {...p} d="M12 7v5l3 2" />
    </svg>
  );
}
