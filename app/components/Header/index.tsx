import { memo } from "react";
import { Link, useLocation } from "react-router";

import ThemeSwitch from "~/components/ThemeSwitch";
import { findPostList } from "~/lib/post-types";

import * as styles from "./styles.css";

interface Props {
  title: string;
}

const Header = ({ title }: Props) => {
  const { pathname } = useLocation();
  // 글 페이지의 h1은 글 제목 하나뿐이어야 한다.
  const Title = findPostList(pathname) ? "h1" : "p";

  return (
    <header className={styles.container}>
      <Title className={styles.title}>
        <Link to="/" prefetch="viewport" viewTransition>
          {title}
        </Link>
      </Title>
      <ThemeSwitch />
    </header>
  );
};

export default memo(Header);
