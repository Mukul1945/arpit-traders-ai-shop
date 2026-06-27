import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/site-config";

export function FloatingWhatsApp() {
  return (
    <motion.a
      href={waLink("Hi Arpit Traders, I'd like to enquire about your products.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.6, type: "spring", stiffness: 200, damping: 18 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-5px_rgba(0,0,0,0.35)] md:bottom-7 md:right-7 md:h-16 md:w-16"
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-whatsapp/40" />
      <MessageCircle className="relative h-7 w-7 md:h-8 md:w-8" />
    </motion.a>
  );
}