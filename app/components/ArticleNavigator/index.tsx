import { Link } from "react-router";

import { toDisplayTitle } from "~/lib/display-title";

import * as styles from "./styles.css";

interface ArticleLink {
  path: string;
  title: string;
}

interface Props {
  previousArticle: ArticleLink | null;
  nextArticle: ArticleLink | null;
}

const ArticleNavigator = ({ previousArticle, nextArticle }: Props) => {
  if (!previousArticle && !nextArticle) {
    return null;
  }

  return (
    <nav className={styles.container} aria-label="이전 글과 다음 글">
      <ul className={styles.navigationList}>
        <li>
          {previousArticle ? (
            <Link className={styles.postLink} to={previousArticle.path} rel="prev" prefetch="viewport" viewTransition>
              ← {toDisplayTitle(previousArticle.title)}
            </Link>
          ) : null}
        </li>
        <li>
          {nextArticle ? (
            <Link className={styles.nextLink} to={nextArticle.path} rel="next" prefetch="viewport" viewTransition>
              {toDisplayTitle(nextArticle.title)} →
            </Link>
          ) : null}
        </li>
      </ul>
    </nav>
  );
};

export default ArticleNavigator;
