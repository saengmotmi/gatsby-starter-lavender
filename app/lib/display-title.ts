/**
 * 제목 앞의 날짜는 발행일로 따로 보여 주므로 떼어 낸다.
 * 화면, <title>, OG, RSS가 모두 이 제목을 쓴다.
 */
export const toDisplayTitle = (title: string) => title.replace(/^\d{4}-\d{2}-\d{2}\s+(?=\S)/, "");
