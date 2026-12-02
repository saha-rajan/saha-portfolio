import { motion } from "motion/react";
import { ArrowRight, Linkedin, Mail } from "lucide-react";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { useState } from "react";

export function Contact() {
  const [message, setMessage] = useState("");

  const handleSendEmail = () => {
    const recipient = "thiruvenkata.saha@gmail.com";
    const subject = "Message from Portfolio";
    const body = encodeURIComponent(message);
    
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${body}`;
  };

  // Same container and 6-column grid as the homepage (and the background grid lines),
  // and the same type steps as the homepage hero.
  const mono = { fontFamily: "'IBM Plex Mono', monospace" };
  return (
    <div className="max-w-[1200px] mx-auto px-8 md:px-16 lg:px-24 pt-24 sm:pt-32 pb-24 min-h-screen relative">
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-x-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-5 mb-12"
        >
          <h1
            className="text-[1.75rem] sm:text-4xl lg:text-[2.75rem] leading-[1.15] tracking-tighter font-normal text-white mb-5"
            style={mono}
          >
            Say hello!
          </h1>
          <p
            className="text-[#D9D9D9] text-base sm:text-lg md:text-xl max-w-[60ch]"
            style={{ ...mono, lineHeight: 1.55 }}
          >
            If you've scrolled this far, that's reason enough. I'm always open to feedback, ideas, or even a quick chat about design, films, or anything random.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-4 lg:col-start-1 space-y-4"
        >
          <label htmlFor="contact-message" className="block text-sm text-[#8C8C8C]" style={mono}>
            Drop me a note, I read them all ↓
          </label>
          <Textarea
            id="contact-message"
            name="message"
            placeholder="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-[160px] bg-[#141414]/60 border border-white/10 text-[#D9D9D9] text-base rounded-lg resize-none focus-visible:ring-1 focus-visible:ring-white/30 p-4"
          />
          <Button
            onClick={handleSendEmail}
            className="w-full h-12 bg-transparent border border-white text-white hover:bg-white hover:text-black rounded-lg text-base font-medium transition duration-300"
            style={mono}
          >
            Send Email
          </Button>
        </motion.div>
      </div>
    </div>
  );
}