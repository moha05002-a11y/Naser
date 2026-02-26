## Packages
date-fns | Formatting event countdowns and message timestamps
framer-motion | Smooth HUD transitions, modal pop-ins, and typing indicators

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  display: ["var(--font-display)"],
  sans: ["var(--font-sans)"],
}
WebSocket connects to /ws path and expects messages in JSON format according to ws schema.
Auth uses standard httpOnly cookies via credentials: "include".
