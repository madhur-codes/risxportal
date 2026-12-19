import { AppPortal } from "@/components/AppPortal";

export default function HomePage() {
  const whatsappUrl =
    process.env.NEXT_PUBLIC_WHATSAPP_URL || "https://wa.me/14434431135";
  const telegramUrl =
    process.env.NEXT_PUBLIC_TELEGRAM_URL || "https://t.me/risxplugger";

  return <AppPortal whatsappUrl={whatsappUrl} telegramUrl={telegramUrl} />;
}
