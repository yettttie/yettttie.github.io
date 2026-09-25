import Teek from 'vitepress-theme-teek';
import DocsLayout from './DocsLayout.vue';
import ToneCopy from './ToneCopy.vue';
import zhCn from 'vitepress-theme-teek/es/locale/lang/zh-cn.mjs';
import 'vitepress-theme-teek/index.css';
import './custom.css';

// Teek 1.6 reads its built-in locale object directly. Mutating that shared
// object keeps the server render and browser hydration on the same Korean copy.
zhCn.lang = 'ko-KR';
zhCn.tk = {
  archives: { label: '보관함', title: '보관함', totalCount: '총 {count}개 문서', year: '년', month: '월', count: '개', notFound: '지정되지 않음' },
  articleAnalyze: { label: '문서 분석', wordCount: '문서 글자 수', readingTime: '예상 읽기 시간', pageView: '조회수' },
  articleAppreciation: { label: '문서 응원', contentLabel: '응원 방법' },
  articleBreadcrumb: { label: '문서 이동 경로', home: '처음으로' },
  breadcrumb: { label: '이동 경로' },
  articleInfo: { label: '문서 정보', author: '작성자', createTime: '작성일', updateTime: '수정일', category: '분류', tag: '태그' },
  articleOverview: { label: '문서 목록', overview: '목록', category: '분류', name: '문서 목차', title: '문서 제목', date: '게시일', wordCount: '글자 수', readingTime: '예상 읽기 시간' },
  articleShare: { label: '문서 공유', text: '이 페이지 공유', copiedText: '링크를 복사했어요' },
  articleTitle: { label: '문서 제목' },
  articleUpdate: { label: '최근 업데이트', moreLabel: '더 많은 문서 보기 →' },
  catalogue: { label: '카탈로그 페이지', title: '카탈로그' },
  demoCode: { playground: 'Playground에서 편집', github: 'GitHub에서 편집', copy: '코드 복사', collapseSource: '소스 코드 보기', expandSource: '소스 코드 숨기기', notSupport: '브라우저가 복사를 지원하지 않아요', copySuccess: '복사했어요', copyFail: '복사하지 못했어요' },
  footerInfo: { label: '푸터 정보', socialLabel: '소셜 링크', infoLabel: '푸터 내용' },
  home: { label: '홈', postLabel: '문서 목록', cardLabel: '안내서 카드' },
  homeBanner: { label: '홈 배너', wavesLabel: '홈 배너 물결', bgImgLabel: '홈 배너 배경 이미지', maskLabel: '홈 배너 오버레이', bgPureLabel: '홈 배너 배경색', contentLabel: '홈 배너 내용', titleLabel: '홈 배너 제목', descLabel: '홈 배너 설명', descSwitchLabel: '설명 전환', descTypedLabel: '설명 타이핑 효과', featureLabel: '홈 배너 기능' },
  homePost: { label: '문서 목록', emptyLabel: '문서가 없어요', pageLabel: '문서 페이지 탐색', moreLabel: '명령어 보기 →', pin: '고정: {sticky}', pinLabel: '고정 문서', excerptLabel: '문서 요약', infoLabel: '문서 정보', coverImgLabel: '문서 표지 이미지' },
  pageCard: { label: '홈 카드', prev: '이전', next: '다음' },
  categoryCard: { pageTitle: '{icon}전체 분류', homeTitle: '{icon}명령어 분류', label: '분류 카드', emptyLabel: '분류가 없어요', listLabel: '분류 목록', moreLabel: '더 보기 →' },
  docAnalysisCard: { title: '{icon}안내서 정보', totalPosts: '문서 수', weekAddNum: '최근 1주 추가', monthAddNum: '최근 1개월 추가', runtime: '운영 기간', totalWordCount: '전체 글자 수', lastActiveTime: '최근 활동', viewCount: '조회수', visitCount: '방문자 수', fileUnit: '개', runtimeLess: '하루 미만', runtimeUnit: '일', wordCountUnit: '자', viewCountUnit: '회', visitCountUnit: '명', label: '안내서 분석 카드' },
  friendLinkCard: { title: '{icon}관련 링크', emptyLabel: '관련 링크가 없어요', label: '관련 링크 카드', listLabel: '관련 링크 목록' },
  myCard: { label: '프로필 카드', avatarAlt: '예티봇 아바타', avatarTitle: '예티봇', socialLabel: '소셜 링크', bloggerLabel: '안내서 작성자' },
  tagCard: { pageTitle: '{icon}전체 태그', homeTitle: '{icon}인기 태그', label: '태그 카드', emptyLabel: '태그가 없어요', listLabel: '태그 목록', moreLabel: '더 보기 →' },
  topArticleCard: { title: '{icon}추천 문서', label: '추천 문서 카드', emptyLabel: '추천 문서가 없어요', listLabel: '추천 문서 목록' },
  image: { error: '이미지를 불러오지 못했어요' },
  notice: { label: '공지', title: '공지', openLabel: '공지 열기', closeLabel: '공지 닫기', headLabel: '공지 머리말', contentLabel: '공지 내용' },
  pagination: { goto: '이동', pagesize: '개씩 보기', total: '총 {total}개', pageClassifier: '페이지', page: '페이지', prev: '이전 페이지', next: '다음 페이지', currentPage: '현재 {pager}페이지', prevPages: '이전 {pager}페이지', nextPages: '다음 {pager}페이지' },
  rightBottomButton: { backTopTitle: '맨 위로', toComment: '댓글로 이동' },
  themeEnhance: { title: '테마 설정', layoutSwitch: { title: '레이아웃 전환', helpDesc: '읽기 환경에 맞게 레이아웃을 조정해요.', fullWidthTipTitle: '전체 펼치기', fullWidthHelpTipContent: '사이드바와 본문을 화면 전체로 펼쳐요.', sidebarWidthAdjustableOnlyTipTitle: '사이드바 너비 조절', sidebarWidthAdjustableOnlyHelpTipContent: '사이드바 너비만 조절해요.', bothWidthAdjustableTipTitle: '전체 너비 조절', bothWidthAdjustableHelpTipContent: '사이드바와 본문 너비를 조절해요.', originalWidthTipTitle: '기본 너비', originalWidthHelpTipContent: 'VitePress 기본 레이아웃 너비' }, docLayoutMaxWidth: { title: '문서 최대 너비', helpDesc: '문서 본문 너비', helpTipTitle: '문서 너비 조절', helpTipContent: '문서 본문 최대 너비를 조절해요.' }, pageLayoutMaxWidth: { title: '페이지 최대 너비', helpDesc: '페이지 너비', helpTipTitle: '페이지 너비 조절', helpTipContent: '페이지 최대 너비를 조절해요.' }, themeColor: { title: '테마 색상', speedLabel: '확산', label: '기본 테마 색상', tip: '기본 테마 색상', primaryLabel: '브랜드', successLabel: '성공', warningLabel: '경고', dangerLabel: '경고', helpDesc: '테마 색상을 선택해요.', helpTipTitle: '기본 테마 색상', helpTipContent: '사이트의 강조 색상을 바꿔요.', customizeHelpTipTitle: '사용자 지정 색상', customizeHelpTipContent: '나만의 테마 색상을 추가해요.' }, spotlight: { title: '포커스 라이트', helpDesc: '현재 읽는 요소를 강조해요.', onTipTitle: '켜기', onHelpTipContent: '포커스 라이트 켜기', offTipTitle: '끄기', offHelpTipContent: '포커스 라이트 끄기' }, spotlightStyles: { title: '포커스 스타일', helpDesc: '포커스 표시 방법', asideTipTitle: '옆줄', asideHelpTipContent: '현재 요소 옆에 줄을 표시해요.', underTipTitle: '밑줄', underHelpTipContent: '현재 요소 아래에 배경을 표시해요.' } },
  login: { label: '로그인 페이지', reset: '초기화', login: '로그인', loginSuccess: '로그인에 성공했어요!', loginError: '사용자 이름 또는 비밀번호가 잘못됐어요!', loginInfoNonNull: '사용자 이름과 비밀번호를 입력해 주세요!', usernamePlaceholder: '사용자 이름을 입력해 주세요', passwordPlaceholder: '비밀번호를 입력해 주세요', verifyCodePlaceholder: '인증 코드를 입력해 주세요', verifyCodeNonNull: '인증 코드를 입력해 주세요', verifyCodeError: '올바른 인증 코드를 입력해 주세요' },
  riskLink: { label: '외부 링크 안내', title: '{name}을(를) 떠나려고 해요.', linkIllegal: '링크를 확인하는 중이에요...', confirmButtonText: '계속 이동' },
  sidebarTrigger: { label: '사이드바 열기/닫기' }
};

export default {
  extends: Teek,
  Layout: DocsLayout,
  enhanceApp({ app }) {
    app.component('ToneCopy', ToneCopy);
  }
};
