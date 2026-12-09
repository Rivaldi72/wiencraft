import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ImageZoomProvider } from "@/components/ui/image-zoom";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <ImageZoomProvider>
      <Navbar />
      <main className="min-w-0 overflow-x-clip">{children}</main>
      <Footer />
      <WhatsAppButton />
    </ImageZoomProvider>
  );
}
