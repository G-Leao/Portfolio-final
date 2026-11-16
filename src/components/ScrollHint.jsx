// components/ScrollHint.jsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ScrollHint() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hide = () => setVisible(false);
    window.addEventListener("wheel", hide, { once: true });
    window.addEventListener("touchmove", hide, { once: true });
    return () => {
      window.removeEventListener("wheel", hide);
      window.removeEventListener("touchmove", hide);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
        >
          {/* Gotícula */}
          <div className="relative w-px h-12 overflow-hidden">
            <div
              className="absolute inset-0"
              style={{ animation: "drip 1.6s ease-in-out infinite" }}
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    "linear-gradient(to bottom, transparent 0%, rgba(34,211,238,0.9) 50%, transparent 100%)",
                }}
              />
            </div>
          </div>

          <span className="font-mono text-[10px] tracking-[0.25em] text-cyan-400/30">
            scroll
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
