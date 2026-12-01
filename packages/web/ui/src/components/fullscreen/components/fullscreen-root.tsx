import { useCallback, useEffect, useState } from "react";

import {
  FullscreenContext,
  type FullscreenContextProps,
} from "../context/fullscreen-context";
import type { DialogStateType } from "../types/dialog-state-type";
import type { IsTransitioningType } from "../types/is-transitioning-type";

interface FullscreenProviderProps {
  isOpen: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  defaultOpen?: boolean;
  onClose?: () => void;
  delayCloseTime?: number;
  /** When it becomes `true` while open (e.g. a route change), the fullscreen closes. */
  closeOnChange?: boolean;
  children: React.ReactNode;
}

/** The root of a {@link Fullscreen}: it owns the open state, or receives it through `isOpen`, and shares it with its parts. */
export function FullscreenProvider({
  children,
  onClose,
  onOpenChange,
  isOpen: externalIsOpen,
  delayCloseTime = 200,
  defaultOpen = false,
  closeOnChange = false,
}: FullscreenProviderProps) {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const [isTransitioning, setIsTransitioning] =
    useState<IsTransitioningType>(undefined);
  const isFullscreenOpen = externalIsOpen ?? isOpen;
  const fullscreenState: DialogStateType = isOpen
    ? "open"
    : isTransitioning
      ? "transitioning"
      : "closed";

  /**
   * Altera o estado de abertura/fechamento.
   */
  const handleChangeFullscreenState = useCallback(
    (newState: boolean) => {
      if (newState === isFullscreenOpen || isTransitioning) {
        return null;
      }
      setIsTransitioning(newState ? "opening" : "closing");
      if (onOpenChange) {
        onOpenChange(newState);
      } else {
        setIsOpen(newState);
      }

      if (!newState) {
        onClose?.();
      }
      setTimeout(() => {
        setIsTransitioning(undefined);
      }, delayCloseTime);
    },
    [isFullscreenOpen, isTransitioning, onOpenChange, onClose, delayCloseTime],
  );

  function toggleFullscreen() {
    handleChangeFullscreenState(!isFullscreenOpen);
  }

  const value: FullscreenContextProps = {
    isOpen: isFullscreenOpen,
    onClose,
    handleChangeFullscreenState,
    toggleFullscreen,
    fullscreenState,
    isTransitioning,
  };

  useEffect(() => {
    if (closeOnChange && isOpen) {
      handleChangeFullscreenState(false);
    }
  }, [isOpen, closeOnChange, handleChangeFullscreenState]);

  return (
    <FullscreenContext.Provider value={value}>
      {children}
    </FullscreenContext.Provider>
  );
}
