import { whatsappHref } from "@/config/studio";
import { WhatsAppIcon } from "./icons";

/** Green WhatsApp button. Goes to the contact page while no WhatsApp number is configured. */
export default function WhatsAppButton({
  label = "Chat on WhatsApp",
  message,
  className = "",
}: {
  label?: string;
  message?: string;
  className?: string;
}) {
  const href = whatsappHref(message);
  const external = href.startsWith("https://");
  return (
    <a
      className={`s-btn s-btn-wa ${className}`}
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-track="whatsapp"
    >
      <WhatsAppIcon />
      {label}
    </a>
  );
}
