/** 글의 종류와 화면에 적는 이름. 글 머리말의 type으로 정하며, 폴더나 주소와는 상관없다. */
export const postTypeLabels = { tech: "Tech", essay: "Essay", fleeting: "Fleeting" } as const;

export type PostType = keyof typeof postTypeLabels;

const isPostType = (value: string): value is PostType => Object.hasOwn(postTypeLabels, value);

/** 글 머리말의 type을 읽는다. 비어 있거나 예전 이름인 article이면 기술 글로 본다. */
export const parsePostType = (value: unknown): PostType => {
  const name = String(value || "tech")
    .trim()
    .toLowerCase();

  if (name === "article") {
    return "tech";
  }

  if (!isPostType(name)) {
    throw new Error(`type은 ${Object.keys(postTypeLabels).join(", ")} 중 하나여야 합니다: ${value}`);
  }

  return name;
};

/** 예전 글과 동기화한 메모는 종류를 태그에도 적어 두었다. 종류는 따로 보여 주므로 태그에서는 뺀다. */
export const isTypeTag = (tag: string) => {
  const name = tag.trim().toLowerCase();
  return name === "article" || isPostType(name);
};

export type Post = {
  id: string;
  path: string;
  type: PostType;
  category: string;
  slug: string;
  title: string;
  description: string;
  excerpt: string;
  date: string;
  tags: string[];
  ogImage: string;
  thumbnail: string;
  draft: boolean;
  html: string;
  tableOfContents: string;
};

export type PostSummary = Omit<Post, "html" | "tableOfContents">;

export interface PostList {
  path: string;
  label: string;
  types: PostType[];
}

export const toListPath = (type: PostType) => `/${type}/`;

const toTypeList = (type: PostType): PostList => ({ path: toListPath(type), label: postTypeLabels[type], types: [type] });

/** 첫 화면의 탭. All에는 짧은 메모를 섞지 않는다. */
export const postLists: PostList[] = [
  { path: "/", label: "All", types: ["tech", "essay"] },
  toTypeList("tech"),
  toTypeList("essay"),
  toTypeList("fleeting"),
];

/** 주소에 맞는 목록을 찾는다. 끝의 슬래시는 있어도 없어도 같다. */
export const findPostList = (pathname: string) => {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return postLists.find((list) => list.path === path);
};
