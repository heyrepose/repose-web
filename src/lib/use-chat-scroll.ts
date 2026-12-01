import { useCallback, useLayoutEffect, useRef, useState } from "react";

/** Within this distance of the end, the reader counts as "at the bottom". */
const NEAR_BOTTOM = 120;

/**
 * Scrolling for a chat thread: follows new messages while you are at the
 * bottom (or when you send one), keeps your place when older ones load above,
 * and otherwise says there is something new below.
 */
export function useChatScroll({
  oldestId,
  newestId,
  newestIsMine,
  typing,
}: {
  oldestId?: string;
  newestId?: string;
  newestIsMine: boolean;
  typing: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const atBottomRef = useRef(true);
  const last = useRef<{ oldest?: string; newest?: string; height: number }>({
    height: 0,
  });
  const [atBottom, setAtBottom] = useState(true);
  const [hasNew, setHasNew] = useState(false);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    const box = ref.current;
    box?.scrollTo({ top: box.scrollHeight, behavior });
    setHasNew(false);
  }, []);

  const onScroll = useCallback(() => {
    const box = ref.current;
    if (!box) return;
    const near =
      box.scrollHeight - box.scrollTop - box.clientHeight < NEAR_BOTTOM;
    atBottomRef.current = near;
    setAtBottom(near);
    if (near) setHasNew(false);
  }, []);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const before = last.current;
    const arrived = newestId !== before.newest;

    if (oldestId !== before.oldest && !arrived) {
      // Older messages were added above: hold the same message in view.
      box.scrollTop += box.scrollHeight - before.height;
    } else if (!before.newest || atBottomRef.current || (arrived && newestIsMine)) {
      scrollToBottom();
    } else if (arrived) {
      setHasNew(true);
    }
    last.current = {
      oldest: oldestId,
      newest: newestId,
      height: box.scrollHeight,
    };
  }, [oldestId, newestId, newestIsMine, typing, scrollToBottom]);

  return { ref, onScroll, atBottom, hasNew, scrollToBottom };
}
