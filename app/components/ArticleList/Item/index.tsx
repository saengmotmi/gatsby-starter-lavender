import { Link, type PrefetchBehavior } from "react-router";
import { memo } from "react";

import * as styles from "./styles.css";

interface Props {
  slug: string;
  title: string;
  date: string;
  description: string;
  typeLabel?: string;
  prefetch?: PrefetchBehavior;
}

const ArticleListItem = ({ slug, title, date, description, typeLabel, prefetch }: Props) => (
  <li className={styles.item}>
    <article className="post-list-item" itemScope itemType="http://schema.org/Article">
      <div className={styles.heading}>
        <h3 className={styles.title}>
          <Link className={styles.link} to={slug} itemProp="url" prefetch={prefetch} viewTransition>
            <span itemProp="headline">{title}</span>
          </Link>
        </h3>
        <p className={styles.metadata}>
          {typeLabel ? <span>{typeLabel}</span> : null}
          <time dateTime={date} itemProp="datePublished">
            {date.slice(5)}
          </time>
        </p>
      </div>
      <p
        className={styles.description}
        dangerouslySetInnerHTML={{
          __html: description,
        }}
        itemProp="description"
      />
    </article>
  </li>
);

export default memo(ArticleListItem);
