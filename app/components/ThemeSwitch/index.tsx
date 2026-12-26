import { memo, useEffect, useState } from "react";

import { useDarkMode } from "~/hooks/useDarkMode";

import * as styles from "./styles.css";

const ThemeSwitch = () => {
  const [darkMode, setDarkMode] = useDarkMode();
  // 미리 렌더한 HTML은 테마를 모른다. hydration은 어긋난 속성을 고치지 않으므로 마운트한 뒤에 반영한다.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <button
      aria-label="다크 모드"
      aria-pressed={mounted && darkMode}
      className={styles.button}
      onClick={() => setDarkMode((previousMode) => !previousMode)}
      type="button"
    >
      <span className={styles.icon} />
    </button>
  );
};

export default memo(ThemeSwitch);
