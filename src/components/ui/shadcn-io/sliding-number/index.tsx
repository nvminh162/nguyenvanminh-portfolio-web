import { motion, useReducedMotion } from "motion/react";

/** Only mount the displayed digits so hidden rollers cannot enter the link's name. */
export function SlidingNumber({ value }: { value: number }) {
  const reduced = useReducedMotion();
  const digits = value.toLocaleString("en-US");

  return (
    <span className="inline-flex overflow-hidden tabular-nums">
      {reduced ? digits : Array.from(digits, (digit, index) => (
        <motion.span
          key={digits.length - index + "-" + digit}
          initial={{ y: "55%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.12 }}
        >
          {digit}
        </motion.span>
      ))}
    </span>
  );
}
