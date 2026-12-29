# Lavender Blog

Gatsby 기반 스타터를 React Router v8 Framework Mode + Vite SSG로 마이그레이션한 정적 블로그입니다.

## Runtime Contract

- Node: `24.x` (`.nvmrc`)
- Yarn: `4.19.0` (`packageManager`, `.yarn/releases/yarn-4.19.0.cjs`)
- Install policy: `yarn install --immutable`

로컬, CI, Netlify 모두 같은 계약을 따릅니다. 버전 정보는 반드시 위 3개 파일 기준으로 함께 수정합니다.

## Quick Start

```bash
corepack yarn install --immutable
corepack yarn dev
```

## Commands

```bash
yarn new:post   # 새 글 스캐폴딩
yarn sync:obsidian # Obsidian fleeting 노트 동기화
yarn dev        # 콘텐츠 생성 + 개발 서버(content 변경 자동 반영)
yarn build      # 콘텐츠 생성 + 정적 빌드
yarn typecheck  # route typegen + tsc
yarn verify     # typecheck + build
```

## New Post CLI

새 글 템플릿을 자동으로 생성합니다.

```bash
yarn new:post
```

옵션 기반으로 바로 생성할 수도 있습니다.

```bash
yarn new:post -- \
  --category article \
  --slug my-first-post \
  --title "2026-02-21 새 글 제목" \
  --description "한 줄 요약" \
  --tags "React"

# 에세이
yarn new:post -- --essay --slug my-essay --title "2026-02-21 에세이 제목" --description "한 줄 요약"

# fleeting 전용 빠른 생성
yarn new:post -- --fleeting --slug quick-note --title "짧은 메모" --description "한 줄 요약"
```

## 글 종류

글 머리말의 `type`으로 정합니다. 폴더와 주소는 종류와 상관없습니다.

| `type` | 목록 | 고르는 기준 |
| --- | --- | --- |
| `tech` (기본값) | `/tech/` | 읽고 나서 기술이 남는 글 |
| `essay` | `/essay/` | 읽고 나서 사람이나 생각이 남는 글 |
| `fleeting` | `/fleeting/` | 짧은 메모 |

- 홈(`/`)에는 `tech`와 `essay`를 함께 보여 주고, 날짜 옆에 종류를 적습니다. 목록에는 탭에 있는 말만 쓰고, `React` 같은 주제는 `tags`에 적어 글 화면에서 보여 줍니다.
- 이전 글과 다음 글은 같은 종류끼리 이어집니다.
- 예전 이름인 `article`은 `tech`로 봅니다. 그 밖의 값을 쓰면 빌드가 실패합니다.

## Analytics (GTM)

Google Tag Manager를 `<head>` script + `<body>` noscript iframe 방식으로 적용합니다.

- 컨테이너 ID: `GTM-NGXTQ8ZS`
- 적용 위치: `app/root.tsx`
- 프로덕션 빌드에서만 GTM 스니펫이 삽입됩니다.

GTM 태그/트리거/변수 설정은 Google Tag Manager 콘솔에서 관리합니다.

## Obsidian Sync

iCloud Obsidian 노트를 `content/blog/fleeting`로 동기화합니다.

```bash
# 1) 볼트 경로를 한 번 설정
export OBSIDIAN_VAULT_PATH="$HOME/Library/Mobile Documents/iCloud~md~obsidian/Documents/<VaultName>"

# 2) 기본 소스 폴더(Publish/Fleeting) 동기화
yarn sync:obsidian

# 변경 확인만
yarn sync:obsidian -- --dry-run

# 소스에서 삭제된 노트도 블로그 파일에서 제거
yarn sync:obsidian -- --prune
```

기본 소스 폴더는 `Publish/Fleeting`이며, 바꾸려면 `OBSIDIAN_FLEETING_DIR` 또는 `--source`를 사용하세요.

## Build/Data Flow

- Content source: `content/blog/**/*.md`
- Static assets: `static/`
- Build data generator: `scripts/generate-content.mjs`
- Generated artifacts:
  - `app/generated/posts.json`
  - `public/content/blog/**/*`
  - `public/og/**/*` (OG 이미지)
  - `public/rss.xml`
  - `public/rss-fleeting.xml`
  - `public/sitemap.xml`
  - `public/robots.txt`

## 본문 이미지

- 이미지는 글과 같은 폴더(또는 `images/`)에 두고 상대 경로로 넣습니다. 외부 사이트 주소를 쓰면 테스트가 실패합니다.
- PNG와 JPEG는 빌드할 때 WebP로 줄여서 내보냅니다. 원본은 그대로 두면 됩니다. 결과는 `.cache/webp-v2`에 저장해 다음 빌드에서 다시 씁니다.

## 본문 이미지 슬라이더

이미지 파일을 글의 Markdown 파일과 같은 폴더에 두고, 본문에 아래처럼 작성합니다. 로컬 이미지는 일반 본문 이미지와 동일하게 빌드 시 복사되고 blur placeholder가 적용됩니다.

```html
<div class="image-slider" role="region" aria-label="작품 모음" tabindex="0">
  <figure>
    <img src="./artwork-01.jpg" alt="첫 번째 작품 설명" />
    <figcaption>작품명, 제작 연도</figcaption>
  </figure>
  <figure>
    <img src="./artwork-02.jpg" alt="두 번째 작품 설명" />
    <figcaption>작품명, 제작 연도</figcaption>
  </figure>
</div>
```

모바일에서는 손가락으로, 데스크톱에서는 트랙패드·가로 스크롤로 넘길 수 있습니다. 각 작품은 스크롤 스냅 지점에 맞춰 정렬됩니다.

## Blog Essentials

기술 블로그 운영을 위한 기본 SEO/배포 산출물을 빌드 시 자동 생성합니다.

- RSS: `rss.xml`
- Sitemap: `sitemap.xml` (홈 + 공개 포스트)
- Robots: `robots.txt` (Sitemap 경로 포함)
- Structured data:
  - 홈: `WebSite`, `Blog`
  - 포스트: `BlogPosting`

## Routes

- `/`: 포스트 목록 + 검색/태그 필터
- `/:category/:slug`: 포스트 상세

## Maintenance Docs

- 기여 가이드: `CONTRIBUTING.md`
- 아키텍처: `docs/architecture.md`
- 결정 기록(ADR): `docs/adr/0001-runtime-and-build-contract.md`
- UX 체크리스트: `docs/ux-checklist.md`
- 프로덕션 점검 리포트: `docs/reviews/production-2026-02-15.md`

## Testbed Policy

이 저장소는 프로덕션 블로그의 SSG 사용성/성능 기준을 검증하고 학습하기 위한 테스트베드입니다.
신규 변경은 `docs/ux-checklist.md` 기준으로 검토하고, 미충족 항목은 이슈로 추적합니다.
