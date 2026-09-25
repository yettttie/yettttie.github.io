# 예티 웹사이트

블로그 랜딩 원본 HTML·CSS·스크립트를 직접 이식한 홈페이지입니다. 자기소개·블로그 게시글·playground 실험 영역을 제외하고 원본 디자인과 예티 인터랙션을 유지합니다. 기존 Astro 랜딩의 예티 봇 TMI 네 항목과 사용 예시·문의 링크를 복원했습니다. 명령어 문서는 Alternatives의 VitePress Teek 버전을 독립적으로 가져왔습니다.

## 로컬에서 보기

```powershell
cd C:\Users\sooda\Yettttie-github.io\yettttie.github.io
npm ci
npm run build
npm run dev
```

기본 주소: http://127.0.0.1:4327

- `/`: 새 랜딩페이지
- `/commands/`: Teek 사용설명서
- `/commands/commands/`: 명령어 검색 및 분류 (검색어 `?q=코디` 지원)
- `/old/`: 이전 사이트
- `/unionsolver/`, `/guild-inspecter/`: 기존 웹 도구
- `/midnightchaser/`: 새 미드나잇 체이서 가구 기록 도구

포트가 사용 중이면 PowerShell에서 `$env:PORT = '4328'`로 바꾼 뒤 실행합니다. 종료는 Ctrl+C입니다. HTML 파일을 직접 여는 대신 로컬 서버를 사용해주세요. 사이트 루트 기준 경로와 문서 검색 모듈을 사용합니다.

## 수정 위치

- `index.html`: 새 랜딩 내용과 링크
- `tokens.css`: 블로그 원본 토큰 그대로
- `landing/reference/`: 원본 retro.css, 예티·눈내리기·눈덩이 놀이 자산 (바이트 단위 그대로)
- `landing/integration.css`: 추가 도구와 Astro TMI 영역에만 적용하는 스타일
- `landing/main.js`: 원본 script.js에서 제거된 소개·게시글 핸들러만 덜어내고 명령어 링크를 연결한 코드. 입·눈·프로젝트 탭·채팅 데모 유지
- `site-source/docs/`: 명령어 원본 Markdown (67개 공개 기능 문서)
- `site-source/docs/.vitepress/config.mjs`: Teek 설정, 메뉴, 사이드바
- `site-source/docs/.vitepress/theme/`: 한국어 테마, 스타일, 명령어 검색 컴포넌트
- `commands/`: `npm run build`로 생성되는 정적 문서. 기존 GitHub Pages 루트 배포 방식에서 그대로 사용할 수 있도록 저장소 안에 생성합니다.

문서만 개발할 때는 `npm run docs:dev`를 실행하고 http://127.0.0.1:4318/commands/ 를 엽니다. 이 서버는 문서 전용입니다. 랜딩·기존 도구까지 이동하는 통합 검수는 `npm run build` 후 기본 미리보기 서버에서 합니다.

## 기존 사이트 보존

새 랜딩은 `index.html`, `.gitignore`를 수정했고, 추가 요청으로 `midnightchaser/index.html`, `style.css`, `script.js`를 개편했습니다. 그 외 기존 도구와 문서는 유지합니다.

- 이전 랜딩 원본은 `site-source/legacy-index.original.html`에 바이트 단위로 보존했습니다.
- `site-source/legacy-manifest.json`에 이전 정적 파일 208개의 SHA-256을 기록했습니다.
- `old/`는 전체 정적 사이트 복사본입니다. HTML의 내부 링크 및 검색 엔트리 경로, 검색 번들의 base 경로만 `/old/`에 맞췄습니다. 화면·문서·도구 로직은 유지합니다.
- 기존에 Git에서 제외된 로컬 유니온 worker는 archive에서도 제외합니다.
- `C:\Users\sooda\Yettttie-Alternatives`와 `바탕 화면\blog2026` 원본은 수정하지 않았습니다.

## 검증

```powershell
npm run build
npm run verify
```

`verify`는 기존 사이트 및 블로그 원본 자산 보존 해시, archive 검색 경로 수정 범위, 새 정적 페이지의 링크와 리소스 경로를 검사합니다. 이전 사이트에 원래부터 있던 누락 링크는 별도 집계하며 새 문서 검증을 막지 않습니다.

브라우저 검수 캡처와 결과는 Git에서 제외한 `.qa/`에 있습니다. Git 커밋과 원격 배포는 수행하지 않았습니다.

## 사용한 테마

VitePress 1.6.4 / vitepress-theme-teek 1.6.2. 원본 잠금 파일의 버전을 유지했습니다.

- [Teek 공식 문서](https://vp.teek.top/)
- [VitePress 하위 경로 및 정적 리소스](https://vitepress.dev/guide/asset-handling)

Teek 1.6.2 CSS에 선언되어 있으나 패키지에 없는 소셜 아이콘 폰트는 이 사이트에서 사용하지 않습니다. 해당 선언만 빌드 전처리에서 제거해 누락 폰트 요청과 경고를 방지합니다. 테마의 SVG 아이콘은 유지합니다.

블로그 원본 대비 변경 범위와 인터랙션 검증 결과는 `.qa/reference-verification.json`, 같은 크기의 원본/새 화면 비교 캡처는 `.qa/reference-*.png`에 있습니다. 주요 히어로 요소의 치수·폰트·색상을 320/375/414/768/1440px에서 비교합니다.

웹 도구 카드: 유니온 배치기, 메이플 스케줄러, 미드나잇 체이서. 스케줄러는 봇 `/할일` 명령과 같은 `https://yettttie.github.io/todo/#daily` 주소로 연결합니다. 기존 길드 조회 파일은 유지하며 랜딩 카드만 교체했습니다.

## 미드나잇 체이서

`midnightchaser/`는 외부 라이브러리 없이 동작하는 정적 도구입니다. 방 벽과 상하좌우 통로가 있는 3×3 지도에 가구 위치를 기록합니다. 가구 선택은 지도와 구분되는 세로 목록으로 표시합니다. 힌트 찾기·경로·인형 수 기능은 제거했습니다. 같은 가구를 다른 방에 지정하면 기존 가구와 교환합니다. 되돌리기, 새 판, 작은 화면 모드, 브라우저 자동 저장을 지원합니다. 자동 다음 방 선택과 시계 방향 위치 표시는 제거했으며, 빈 방에는 기존 물음표 이미지를 표시합니다. 게임 데이터와 자동 연동하지 않습니다.

숫자키는 숫자패드 배열(789/456/123)로 방을 선택합니다. 가구는 QWE/ASD/ZXC, Delete는 선택 방 지우기, Ctrl/Cmd+Z는 되돌리기입니다. 저장 데이터는 localStorage의 `yettttie.midnightchaser.v2` 키에만 보관합니다.

개편 전 세 파일은 `site-source/legacy-midnightchaser/`에 바이트 단위로 보존했고, `/old/midnightchaser/`에서도 이전 도구를 사용할 수 있습니다. 규칙과 방 연결 구조는 [메이플스토리 공식 가이드](https://maplestory.nexon.com/Guide/N23GameInformation/Articles/465)를 참고했습니다.

레헬른 보라색 배경과 둥근 패널, 기존 `character.png`의 헝겊인형 NPC를 사용합니다. 제목과 버튼에는 공식 메이플스토리 Bold 서체를 원본 그대로 내장했으며, 이용 조건은 `midnightchaser/fonts/LICENSE.txt`에 있습니다. 기존 저장 키는 유지하고 v2 기록은 v3 가구 기록으로 자동 이관합니다.

## 메인 SD 캐릭터

`landing/art/rainbow-character.svg`는 사용자가 제공한 `ddddfff.png`를 보며 직접 작성한 벡터 일러스트입니다. 참고 이미지와 같은 좌표 비율로 머리카락·얼굴·눈·음표·옷깃·손의 베지어 곡선을 작성했고, 부위별 SVG 그룹으로 나누었습니다. 자동 추적 경로나 래스터 이미지는 포함하지 않습니다. 첫 화면의 두 안내 카드 사이에 배치하며 크기와 모바일 간격은 `landing/integration.css`의 `.hero-character`에서 조정합니다. 참고 원본은 변경하지 않았습니다.

캐릭터의 눈 깜빡임은 SVG 내부 스타일에 있으며, `landing/character-motion.js`는 첫 화면의 마우스 위치에 따라 머리를 최대 2.2도 기울입니다. 손과 옷은 고정하고, 포인터가 영역을 벗어나면 정면으로 돌아옵니다. 모션 감소 설정·사이트 애니메이션 정지·터치 환경을 반영하며, 스크립트를 사용할 수 없으면 원래 SVG 이미지로 표시됩니다.

사용설명서는 공개 명령어만 포함합니다. 관리자 문서와 일반 문서에 섞인 운영용 하위 명령은 삭제했으며, 문서 빌드와 카탈로그에서도 관리자 분류를 제외합니다.

### 사용설명서 말투 모드

상단 더보기(…) 메뉴에서 일반과 예티 말투를 선택합니다. 처음 방문하면 예티 말투가 표시되며, 저장된 선택이 있으면 해당 말투를 유지합니다. 모바일에서는 상단 메뉴 안에 있습니다. 선택은 브라우저의 `yettttie.docs.tone`에 저장됩니다.

소개 문구는 `site-source/docs/index.md`의 `<ToneCopy>` 안에서 직접 수정합니다. 일반 문구는 기본 슬롯에, 예티 문구는 `<template #yettttie>` 안에 Markdown으로 작성합니다. 다른 문서에도 같은 컴포넌트를 사용할 수 있습니다. 기능 원본은 `.vitepress/theme/DocsLayout.vue`, `DocsMoreMenu.vue`, `ToneSettings.vue`, `ToneCopy.vue`, `tone.js`에 있으므로 다시 빌드해도 유지됩니다.

전체 사용설명서의 설명·입력값 표·예시 안내·주의사항은 `<ToneCopy>`로 두 말투를 함께 관리합니다. 제목, 명령어 이름과 실제 입력 예시는 두 모드에서 같습니다. 명령어 목록의 예티 말투 요약은 각 문서 앞부분의 `yettttieDescription`에서 수정하며, 별칭별 요약이 있는 경우 `yettttieAliasDescriptions`도 사용합니다. `description`과 `aliasDescriptions`는 일반 말투로 유지합니다. 문서를 수정할 때 조건·숫자가 달라지면 두 말투를 함께 업데이트해주세요.

### 명령어 상태 배지

문서 맨 위 `---` 사이에 `badges: ["불안정", "실험적 기능"]`를 추가하면 사이드바, 전체 명령어 목록, 문서 상단에 표시됩니다. 지우거나 `badges: []`로 바꾸면 배지가 사라집니다. `npm run build`에 자동 반영됩니다. `npm run docs:dev` 실행 중 배지를 변경했다면 개발 서버를 다시 실행해야 사이드바에도 반영됩니다.

기본 색은 불안정(노랑), 문의 필요(연보라), 실험적 기능(하늘색), 필독!(빨강), 최고의 기능(초록)입니다. `badges: [{text: "점검 중", type: "warning"}]`처럼 원하는 문구와 색을 직접 지정할 수도 있습니다. `type`은 `info`, `tip`, `warning`, `danger`, `contact`를 지원합니다. 말투를 바꾸어도 기능 상태 배지는 동일하게 표시됩니다.

사이드바 순서는 `site-source/docs/.vitepress/config.mjs`의 `themeConfig.sidebar` 배열 순서로 정합니다. 그룹 안의 `items` 순서도 그대로 반영됩니다. 문의가 필요한 명령어는 원래 카테고리를 유지하고 해당 카테고리 안의 마지막에 모아둡니다. 현재 7개 항목은 **미니게임 · 놀거리** 하단에 있습니다. 배지만 추가하면 순서가 자동 변경되지는 않으므로, 새 항목을 옮길 때는 해당 그룹의 `items` 배열도 수정해주세요.
