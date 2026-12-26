import { Link, type PrefetchBehavior } from "react-router";
import { memo } from "react";

import * as styles from "./styles.css";

interface Props {
  slug: string;
  title: string;
  date: string;
  description: string;
  prefetch?: PrefetchBehavior;
}

const ArticleListItem = ({ slug, title, date, description, prefetch }: Props) => (
  <li>
    <article className={`post-list-item ${styles.item}`} itemScope itemType="http://schema.org/Article">
      <time className={styles.date} dateTime={date} itemProp="datePublished">
        {date}
      </time>
      <div>
        <h2 className={styles.title}>
          <Link className={styles.link} to={slug} itemProp="url" prefetch={prefetch} viewTransition>
            <span itemProp="headline">{title}</span>
          </Link>
        </h2>
        <p
          className={styles.description}
          dangerouslySetInnerHTML={{
            __html: description,
          }}
          itemProp="description"
        />
      </div>
    </article>
  </li>
);

export default memo(ArticleListItem);
