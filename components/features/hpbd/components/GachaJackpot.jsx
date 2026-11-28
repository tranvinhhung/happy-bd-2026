"use client";

import { useCallback, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import styles from "../styles/GachaJackpot.module.scss";

const colors = ["#f7a8c4", "#ffd36b", "#ffffff", "#d9b7ff", "#a8e5d4"];

export default function GachaJackpot({ open, prize, onClose }) {
  const reduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const tiltY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 180,
    damping: 22,
  });
  const tiltX = useSpring(useTransform(pointerY, [-0.5, 0.5], [6, -6]), {
    stiffness: 180,
    damping: 22,
  });

  const handlePointerMove = useCallback(
    (event) => {
      if (reduceMotion || event.pointerType !== "mouse") return;
      const rect = event.currentTarget.getBoundingClientRect();
      pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
      pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
    },
    [reduceMotion, pointerX, pointerY],
  );

  const resetTilt = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
  }, [pointerX, pointerY]);

  const handleClose = useCallback(() => {
    resetTilt();
    onClose?.();
  }, [onClose, resetTilt]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        x: (i * 73.17) % 100,
        delay: (i * 0.12) % 1.4,
        duration: 2.6 + (i % 4) * 0.4,
        color: colors[i % colors.length],
        rotate: (i * 53) % 720,
      })),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, handleClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && prize && (
        <motion.div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label="Trúng quà Gacha đặc biệt"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) handleClose();
          }}
        >
          {!reduceMotion && (
            <>
              <div className={styles.flash} aria-hidden="true" />
              <div className={styles.confetti} aria-hidden="true">
                {confetti.map((p) => (
                  <i
                    key={p.id}
                    className={styles.paper}
                    style={{
                      left: `${p.x}%`,
                      backgroundColor: p.color,
                      animationDelay: `${p.delay}s`,
                      animationDuration: `${p.duration}s`,
                      "--rotate": `${p.rotate}deg`,
                    }}
                  />
                ))}
              </div>
              <div className={styles.fireworks} aria-hidden="true">
                {[0, 1, 2].map((burst) => (
                  <div
                    key={burst}
                    className={styles.firework}
                    style={{
                      left: `${18 + burst * 30}%`,
                      top: `${18 + (burst % 2) * 18}%`,
                      animationDelay: `${burst * 0.45}s`,
                    }}
                  >
                    {Array.from({ length: 8 }, (_, ray) => (
                      <span
                        key={ray}
                        style={{
                          "--angle": `${ray * 45}deg`,
                          "--ray-color": colors[(ray + burst) % colors.length],
                        }}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </>
          )}
          <div className={styles.stage}>
            <motion.div
              className={styles.card3d}
              onPointerMove={handlePointerMove}
              onPointerLeave={resetTilt}
              style={
                reduceMotion
                  ? undefined
                  : {
                      rotateX: tiltX,
                      rotateY: tiltY,
                    }
              }
              initial={
                reduceMotion
                  ? false
                  : {
                      scale: 0.72,
                      y: 45,
                      rotateX: 22,
                      rotateY: -10,
                      rotateZ: -5,
                      opacity: 0,
                    }
              }
              animate={{
                scale: 1,
                y: 0,
                rotateX: 0,
                rotateY: 0,
                rotateZ: 0,
                opacity: 1,
              }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : { scale: 0.88, y: 20, rotateX: -12, opacity: 0 }
              }
              transition={{ type: "spring", stiffness: 165, damping: 18 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className={styles.backSheet} aria-hidden="true" />
              <div className={styles.card}>
                <div className={styles.stars}>✦ ✧ ✦</div>
                <span className={styles.tag}>✧ JACKPOT ✧</span>
                <h2>TRÚNG QUÀ SIÊU ĐẶC BIỆT!</h2>
                <p className={styles.intro}>
                  Một bất ngờ ngọt ngào dành riêng cho em ♡
                </p>
                <div className={styles.gift}>{prize.emoji || "🎁"}</div>
                <h3>{prize.title}</h3>
                {prize.message && (
                  <p className={styles.message}>{prize.message}</p>
                )}
                <div className={styles.signature}>♡ Lucky in love ♡</div>
                <button type="button" onClick={handleClose} autoFocus>
                  Nhận món quà này ♡
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
