'use client';

import { Star } from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
  type SpringOptions,
} from 'motion/react';

import { cn } from '@/lib/utils';
import { SlidingNumber } from '../sliding-number';
import { useCallback, useEffect, useRef, useState } from 'react';

type GitHubFollowersButtonProps = Omit<HTMLMotionProps<'a'>, 'ref'> & {
  username: string;
  transition?: SpringOptions;
};

function GitHubFollowersButton({
  username,
  transition = { stiffness: 90, damping: 50 },
  className,
  ...props
}: GitHubFollowersButtonProps) {
  const profileUrl = `https://github.com/${username}`;
  const reducedMotion = useReducedMotion();
  const spring = useSpring(0, transition);
  const [followers, setFollowers] = useState<number | null>(null);
  const [count, setCount] = useState(0);
  const [displayParticles, setDisplayParticles] = useState(false);
  const particlesTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`https://api.github.com/users/${username}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!controller.signal.aborted) {
          setFollowers(Number.isSafeInteger(data?.followers) && data.followers >= 0 ? data.followers : null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFollowers(null);
      });
    return () => controller.abort();
  }, [username]);

  const showParticles = useCallback(() => {
    if (reducedMotion) return;
    setDisplayParticles(true);
    window.clearTimeout(particlesTimer.current);
    particlesTimer.current = window.setTimeout(() => setDisplayParticles(false), 1500);
  }, [reducedMotion]);

  useEffect(() => () => window.clearTimeout(particlesTimer.current), []);

  useEffect(() => {
    if (followers === null || reducedMotion) return;
    let completed = false;
    const unsubscribe = spring.on('change', (value) => {
      const next = Math.round(value);
      setCount(next);
      if (!completed && next >= followers && followers > 0) {
        completed = true;
        showParticles();
      }
    });
    spring.set(followers);
    return unsubscribe;
  }, [followers, reducedMotion, spring, showParticles]);

  const current = reducedMotion ? (followers ?? 0) : count;
  const fillPercentage = followers ? Math.min(100, (current / followers) * 100) : 0;
  return (
    <motion.a
      href={profileUrl}
      rel="noopener noreferrer"
      target="_blank"
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.05 }}
      onClick={showParticles}
      className={cn(
        "cursor-can-hover border-2 border-black/30 dark:border-white/30 !relative text-sm rounded-lg cursor-pointer whitespace-nowrap font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-[18px] shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className,
      )}
      aria-label={followers === null ? `${username}'s GitHub profile` : `${username}'s GitHub profile, ${followers} followers`}
      {...props}
    >
      <div className='flex items-center gap-2 px-4 py-2 h-10 has-[>svg]:px-3'>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
        <span className="relative inline-flex min-w-[2ch] justify-center" aria-hidden="true">
          {followers === null ? '–' : <SlidingNumber value={current} />}
        </span>
        <div className="relative inline-flex size-[18px] shrink-0">
          <Star
            className="fill-muted-foreground text-muted-foreground"
            size={18}
            aria-hidden="true"
          />
          <Star
            className="absolute top-0 left-0 text-yellow-500 fill-yellow-500"
            aria-hidden="true"
            style={{
              clipPath: `inset(${100 - fillPercentage}% 0 0 0)`,
            }}
          />
          <AnimatePresence>
            {displayParticles && (
              <>
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,215,0,0.4) 0%, rgba(255,215,0,0) 70%)',
                  }}
                  initial={{ scale: 1.2, opacity: 0 }}
                  animate={{ scale: [1.2, 1.8, 1.2], opacity: [0, 0.3, 0] }}
                  transition={{ duration: 1.2, ease: 'easeInOut' }}
                />
                <motion.div
                  className="absolute inset-0 rounded-full"
                  style={{ boxShadow: '0 0 10px 2px rgba(255,215,0,0.6)' }}
                  initial={{ scale: 1, opacity: 0 }}
                  animate={{ scale: [1, 1.5], opacity: [0.8, 0] }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                />
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1 h-1 rounded-full bg-yellow-500"
                    initial={{ x: '50%', y: '50%', scale: 0, opacity: 0 }}
                    animate={{
                      x: `calc(50% + ${Math.cos((i * Math.PI) / 3) * 30}px)`,
                      y: `calc(50% + ${Math.sin((i * Math.PI) / 3) * 30}px)`,
                      scale: [0, 1, 0],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: 0.8,
                      delay: i * 0.05,
                      ease: 'easeOut',
                    }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.a>
  );
}

export { GitHubFollowersButton, type GitHubFollowersButtonProps };
