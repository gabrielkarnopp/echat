import { useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import type { SectionNewChatSelectedProps } from "../SectionNewChatSelected.types";

const GAP = 8;
const MORE_CHIP_WIDTH = 72;

export function useSectionNewChatSelected({ users }: Pick<SectionNewChatSelectedProps, "users">) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(users.length);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  // Mede todos os chips numa fileira oculta e mostra quantos cabem, reservando espaço para o chip "+N".
  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;
    const calculate = () => {
      const widths = Array.from(measure.children).map((child) => (child as HTMLElement).offsetWidth);
      const available = container.clientWidth;
      let used = 0;
      let fit = 0;
      for (let i = 0; i < widths.length; i++) {
        used += widths[i] + (i > 0 ? GAP : 0);
        const isLast = i === widths.length - 1;
        const reserve = isLast ? 0 : GAP + MORE_CHIP_WIDTH;
        if (used + reserve > available) break;
        fit = i + 1;
      }
      setVisibleCount(fit);
    };
    calculate();
    const observer = new ResizeObserver(calculate);
    observer.observe(container);
    return () => observer.disconnect();
  }, [users]);

  const isMenuOpen = Boolean(anchor);
  const hiddenCount = users.length - visibleCount;

  function handleOpenMenu(event: MouseEvent<HTMLElement>) {
    setAnchor(event.currentTarget);
  }
  function handleCloseMenu() {
    setAnchor(null);
  }

  return { containerRef, measureRef, visibleCount, hiddenCount, anchor, isMenuOpen, handleOpenMenu, handleCloseMenu };
}
