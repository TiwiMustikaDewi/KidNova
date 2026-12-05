import React, { useEffect, useRef, useState } from 'react';
import { animate } from 'motion/react';

export default function AnimatedNumber({ value, suffix = '', decimals }) {
  const numericTarget = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(numericTarget);
  const prevRef = useRef(numericTarget);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      prevRef.current = numericTarget;
      setDisplayValue(numericTarget);
      return undefined;
    }

    const from = prevRef.current;
    const controls = animate(from, numericTarget, {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(latest);
      },
      onComplete: () => {
        prevRef.current = numericTarget;
        setDisplayValue(numericTarget);
      }
    });

    prevRef.current = numericTarget;
    return () => controls.stop();
  }, [numericTarget]);

  const resolvedDecimals =
    typeof decimals === 'number'
      ? decimals
      : Number.isInteger(numericTarget)
        ? 0
        : 2;

  const formatted =
    resolvedDecimals === 0
      ? Math.round(displayValue).toString()
      : displayValue.toFixed(resolvedDecimals);

  return (
    <>
      {formatted}
      {suffix}
    </>
  );
}
