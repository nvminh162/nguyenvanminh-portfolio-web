import styles from "./drift.module.css";

export default function Drift({ className }: { className: string }) {
  return (
    <div className={styles.field}>
      {Array.from({ length: 24 }, (_, i) => {
        const offset = 1 + (i * 7) % 15;
        const duration = 9 + i % 7;
        return (
          <div
            key={i}
            className={className}
            style={{
              left: `${i % 2 ? 97 - offset : offset}%`,
              animationDuration: `${duration}s`,
              animationDelay: `-${duration * ((i * 7) % 24) / 24}s`,
            }}
          />
        );
      })}
    </div>
  );
}
