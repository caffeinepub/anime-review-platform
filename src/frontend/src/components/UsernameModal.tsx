import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const PRESET_COLORS = [
  "#a855f7",
  "#06b6d4",
  "#ec4899",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
];

interface UsernameModalProps {
  open: boolean;
  onClose: (username?: string) => void;
}

export default function UsernameModal({ open, onClose }: UsernameModalProps) {
  const [username, setUsername] = useState("");
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [error, setError] = useState("");

  const handleSave = () => {
    if (!username.trim()) {
      setError("Please enter a username");
      return;
    }
    if (username.trim().length < 2) {
      setError("Username must be at least 2 characters");
      return;
    }
    localStorage.setItem("anime_review_username", username.trim());
    localStorage.setItem("anime_review_avatar_color", selectedColor);
    onClose(username.trim());
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            background: "rgba(0,0,0,0.75)",
            backdropFilter: "blur(4px)",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          data-ocid="username.modal"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="glass-card rounded-2xl p-6 w-full max-w-sm relative"
            style={{
              border: "1px solid rgba(168,85,247,0.3)",
              boxShadow: "0 0 40px rgba(168,85,247,0.2)",
            }}
          >
            <button
              type="button"
              onClick={() => onClose()}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
              data-ocid="username.close_button"
            >
              <X size={18} />
            </button>

            <h2 className="text-xl font-bold mb-1 gradient-text">
              Join the Community
            </h2>
            <p className="text-gray-400 text-sm mb-5">
              Pick a username to write reviews and vote
            </p>

            <div className="mb-4">
              <label
                htmlFor="username-input"
                className="text-xs text-gray-400 uppercase tracking-wider mb-2 block"
              >
                Username
              </label>
              <input
                id="username-input"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                }}
                placeholder="Enter your username..."
                maxLength={30}
                className="w-full px-4 py-2.5 rounded-xl text-white placeholder-gray-500 outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
                data-ocid="username.input"
              />
              {error && (
                <p
                  className="text-red-400 text-xs mt-1"
                  data-ocid="username.error_state"
                >
                  {error}
                </p>
              )}
            </div>

            <div className="mb-6">
              <span className="text-xs text-gray-400 uppercase tracking-wider mb-2 block">
                Avatar Color
              </span>
              <div className="flex gap-3">
                {PRESET_COLORS.map((color) => (
                  <button
                    type="button"
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className="w-8 h-8 rounded-full transition-all"
                    style={{
                      background: color,
                      outline:
                        selectedColor === color ? `3px solid ${color}` : "none",
                      outlineOffset: "2px",
                    }}
                    aria-label={`Select color ${color}`}
                    data-ocid="username.radio"
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="w-full py-2.5 rounded-xl font-semibold text-black transition-all"
              style={{
                background: "#a855f7",
                boxShadow: "0 0 20px rgba(168,85,247,0.4)",
              }}
              data-ocid="username.submit_button"
            >
              Save &amp; Continue
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
