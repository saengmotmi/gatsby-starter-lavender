import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** 미리 렌더한 HTML을 hydration하는 동안에만 false다. 이후의 페이지 이동에서는 처음부터 true다. */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
