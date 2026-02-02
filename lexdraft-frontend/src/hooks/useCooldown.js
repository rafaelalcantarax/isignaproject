import { useEffect, useState } from "react";

export function useCooldown(storageKey, seconds = 30) {
  const calc = () => {
    const sentAt = Number(localStorage.getItem(storageKey) || "0");
    if (!sentAt) return 0;
    const diff = Math.floor((Date.now() - sentAt) / 1000);
    return Math.max(0, seconds - diff);
  };

  const [cooldown, setCooldown] = useState(calc);

  useEffect(() => {
    setCooldown(calc());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const start = () => {
    localStorage.setItem(storageKey, String(Date.now()));
    setCooldown(seconds);
  };

  return { cooldown, start, canSend: cooldown <= 0 };
}
