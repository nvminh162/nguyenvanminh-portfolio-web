import styles from "./style.module.scss";

/** A non-blocking entrance that finishes even if hydration fails. */
export default function Preloader() {
  return <div className={styles.introduction} aria-hidden="true" />;
}
