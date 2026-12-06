import { useCallback, type RefObject } from "react";

/** Plein écran d'un élément ; indisponible sur iPhone (Safari ne l'autorise que pour <video>). */
export const useFullscreen = (elementRef: RefObject<HTMLElement | null>) => {
  const isSupported = typeof document !== "undefined" && document.fullscreenEnabled;

  const toggle = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void elementRef.current?.requestFullscreen();
  }, [elementRef]);

  return { isSupported, toggle };
};
