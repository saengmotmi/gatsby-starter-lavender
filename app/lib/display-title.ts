/**
 * 제목 앞의 날짜는 화면에서 따로 보여 주므로 떼어 낸다.
 * RSS, OG, <title>에 쓰는 원래 제목은 바꾸지 않는다.
 */
export const toDisplayTitle = (title: string) => title.replace(/^\d{4}-\d{2}-\d{2}\s+(?=\S)/, "");
