import * as layoutStyles from "~/layout/styles.css";

import * as styles from "./styles.css";

/** 404.html은 스크립트 없이 나가므로 버튼이나 클라이언트 이동에 기대지 않는다. */
const NotFound = () => (
  <div className={layoutStyles.root}>
    <div className={layoutStyles.container}>
      <main className={styles.main}>
        <p className={styles.code}>404</p>
        <h1 className={styles.title}>페이지를 찾을 수 없습니다</h1>
        <p className={styles.description}>주소가 바뀌었거나 없어진 글일 수 있습니다.</p>
        <a className={styles.link} href="/">
          글 목록 보기
        </a>
      </main>
    </div>
  </div>
);

export default NotFound;
