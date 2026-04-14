import { useEffect, useRef, useState } from 'react';

export type Coords = {
  left: number;
  top: number;
};

type HandleDragEnd = (coords: Coords) => void;

export const useDragndrop = (onDragEnd: HandleDragEnd) => {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const dragEndCbRef = useRef<HandleDragEnd | null>(null);

  useEffect(() => {
    dragEndCbRef.current = onDragEnd;
  }, [onDragEnd]);

  useEffect(() => {
    if (!target) return;

    const ac = new AbortController();

    const handleMouseDown = (event: MouseEvent) => {
      event.preventDefault();

      const parent = target.offsetParent as HTMLElement | null;
      if (!parent) return;

      const targetRect = target.getBoundingClientRect();
      const parentRect = parent.getBoundingClientRect();

      const { clientX, clientY } = event;

      // смещение курсора внутри элемента
      const offsetX = clientX - targetRect.left;
      const offsetY = clientY - targetRect.top;

      // стартовая позиция относительно родителя
      let left = targetRect.left - parentRect.left;
      let top = targetRect.top - parentRect.top;

      target.style.zIndex = '1000';

      const handleMouseMove = (e: MouseEvent) => {
        left = e.clientX - parentRect.left - offsetX;
        top = e.clientY - parentRect.top - offsetY;

        target.style.left = `${left}px`;
        target.style.top = `${top}px`;
      };

      const handleMouseUp = () => {
        target.style.zIndex = '0';

        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);

        dragEndCbRef.current?.({ left, top });
      };

      document.addEventListener('mousemove', handleMouseMove, {
        signal: ac.signal,
      });

      document.addEventListener('mouseup', handleMouseUp, {
        signal: ac.signal,
      });
    };

    target.addEventListener('mousedown', handleMouseDown, {
      signal: ac.signal,
    });

    return () => {
      ac.abort();
    };
  }, [target]);

  return {
    setElement: setTarget,
  };
};
