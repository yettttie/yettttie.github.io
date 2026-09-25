import { fileURLToPath } from 'node:url';
import { applySidebarBadges } from './sidebar-badges.mjs';
import {defineConfig} from 'vitepress';
import {defineTeekConfig} from 'vitepress-theme-teek/config';
const baseConfig = defineConfig({
 base: '/commands/',
 srcExclude: ['commands/admin/**'],
 outDir: '../../commands',
 head:[
  [
    "link",
    {
      "rel": "shortcut icon",
      "type": "image/x-icon",
      "href": "/favicon.ico"
    }
  ],
  [
    "meta",
    {
      "property": "og:site_name",
      "content": "Yettttie"
    }
  ],
  [
    "meta",
    {
      "property": "og:type",
      "content": "article"
    }
  ],
  [
    "meta",
    {
      "property": "og:locale",
      "content": "ko"
    }
  ],
  [
    "meta",
    {
      "property": "og:image",
      "content": "https://yettttie.github.io/landing/art/rainbow-character.svg"
    }
  ],
  [
    "meta",
    {
      "property": "og:image:type",
      "content": "image/svg+xml"
    }
  ],
  [
    "meta",
    {
      "property": "og:image:width",
      "content": "840"
    }
  ],
  [
    "meta",
    {
      "property": "og:image:height",
      "content": "630"
    }
  ],
  [
    "meta",
    {
      "property": "og:image:alt",
      "content": "예티봇 메인 캐릭터"
    }
  ],
  [
    "meta",
    {
      "name": "twitter:card",
      "content": "summary_large_image"
    }
  ],
  [
    "meta",
    {
      "name": "twitter:image",
      "content": "https://yettttie.github.io/landing/art/rainbow-character.svg"
    }
  ],
  [
    "meta",
    {
      "name": "twitter:image:alt",
      "content": "예티봇 메인 캐릭터"
    }
  ]
],
 lang:'ko-KR',title:'예티봇 사용설명서',description:'예티봇 명령어와 사용 예시',cleanUrls:true,lastUpdated:false,
 themeConfig:{siteTitle:'Yettttie',logo:'/yetti-logo.png',nav:[{text:'사용설명서',link:'/'},{text:'전체 명령어',link:'/commands/'},{text:'예티 홈',link:'/../',target:'_self'}],
 sidebar:[
  {
    "text": "처음 사용하기",
    "items": [
      {
        "text": "사용설명서",
        "link": "/"
      },
      {
        "text": "빠른 시작",
        "link": "/start/quickstart/"
      },
      {
        "text": "전체 명령어",
        "link": "/commands/"
      },
      {
        "text": "입력 방법",
        "link": "/start/syntax/"
      },
      {
        "text": "자주 묻는 질문",
        "link": "/start/faq/"
      }
    ]
  },
  {
    "text": "기본 사용과 등록",
    "collapsed": false,
    "items": [
      {
        "text": "캐릭터 등록",
        "link": "/commands/basic/character-registration/"
      },
      {
        "text": "테스트 · 예티 얼굴",
        "link": "/commands/basic/basic-triggers/"
      },
      {
        "text": "도움말",
        "link": "/commands/basic/help/"
      },
      {
        "text": "예티 상태",
        "link": "/commands/basic/status/"
      }
    ]
  },
  {
    "text": "캐릭터 관련 명령어",
    "collapsed": false,
    "items": [
      {
        "text": "심볼 세금",
        "link": "/commands/character/symbol-tax/"
      },
      {
        "text": "환산",
        "link": "/commands/character/conversion/"
      },
      {
        "text": "스카우터",
        "link": "/commands/character/scouter/"
      },
      {
        "text": "정보 (/정보)",
        "link": "/commands/character/character-info/"
      },
      {
        "text": "정보 (!정보)",
        "link": "/commands/character/legacy-character-info/"
      },
      {
        "text": "코디",
        "link": "/commands/character/character-outfit/"
      },
      {
        "text": "코디 히스토리",
        "link": "/commands/character/coordi-history/"
      },
      {
        "text": "학생증",
        "link": "/commands/character/student-card/"
      },
      {
        "text": "포토카드",
        "link": "/commands/character/lotte-card/"
      },
      {
        "text": "길드",
        "link": "/commands/character/guild-info/"
      },
      {
        "text": "길드 수로",
        "link": "/commands/character/guild-suro/"
      },
      {
        "text": "유니온",
        "link": "/commands/character/union/"
      },
      {
        "text": "스탯",
        "link": "/commands/character/stat-info/"
      },
      {
        "text": "레벨 경험치",
        "link": "/commands/growth/level-exp/"
      },
      {
        "text": "레벨 진행률",
        "link": "/commands/growth/level-progress/"
      },
      {
        "text": "레벨업 히스토리",
        "link": "/commands/growth/level-history/"
      },
      {
        "text": "시간 경험치 · 그래프",
        "link": "/commands/growth/hourly-exp-history/"
      },
      {
        "text": "경험치 히스토리",
        "link": "/commands/growth/exp-history/"
      },
      {
        "text": "무릉도장 최고 기록",
        "link": "/commands/growth/mureung-record/"
      },
      {
        "text": "무릉도장 히스토리",
        "link": "/commands/growth/mureung-history/"
      }
    ]
  },
  {
    "text": "경험치 · 성장",
    "collapsed": false,
    "items": [
      {
        "text": "심볼 성장 비용",
        "link": "/commands/growth/symbol/"
      },
      {
        "text": "레벨업 경험치",
        "link": "/commands/growth/exp/"
      },
      {
        "text": "성장 비약 경험치",
        "link": "/commands/growth/potion/"
      },
      {
        "text": "코어 강화 재료",
        "link": "/commands/growth/core-level/"
      },
      {
        "text": "EXP · 콘텐츠 경험치",
        "link": "/commands/growth/exp-coupon/"
      },
      {
        "text": "자유전직 비용",
        "link": "/commands/growth/self-transfer/"
      },
      {
        "text": "6차 · 헥사",
        "link": "/commands/growth/hexa/"
      }
    ]
  },
  {
    "text": "게임 관련 계산기",
    "collapsed": false,
    "items": [
      {
        "text": "스타포스 강화 수치",
        "link": "/commands/calculator/starforce/"
      },
      {
        "text": "놀라운 장비강화 주문서",
        "link": "/commands/calculator/notjang/"
      },
      {
        "text": "환생의 불꽃 시뮬레이터",
        "link": "/commands/calculator/flame-simulator/"
      },
      {
        "text": "쿨타임 감소 계산",
        "link": "/commands/calculator/cooldown/"
      },
      {
        "text": "레벨 차이 반감",
        "link": "/commands/calculator/reduction/"
      },
      {
        "text": "방어율 무시 계산",
        "link": "/commands/calculator/ignore-defense/"
      },
      {
        "text": "보스 정보",
        "link": "/commands/calculator/boss-info/"
      },
      {
        "text": "추가옵션",
        "link": "/commands/character/extra-stats/"
      },
      {
        "text": "시드링 정보",
        "link": "/commands/character/seedring/"
      }
    ]
  },
  {
    "text": "메이플 소식 · 정보",
    "collapsed": false,
    "items": [
      {
        "text": "팅패치 확인",
        "link": "/commands/maple/server-status/"
      },
      {
        "text": "메소 시세",
        "link": "/commands/maple/meso-price/"
      },
      {
        "text": "썬데이 메이플",
        "link": "/commands/maple/sunday/"
      },
      {
        "text": "공지 · 이벤트 · 업데이트",
        "link": "/commands/maple/maple-notice/"
      },
      {
        "text": "캐릭터 랭킹",
        "link": "/commands/maple/maple-ranking/"
      }
    ]
  },
  {
    "text": "미니게임 · 놀거리",
    "collapsed": false,
    "items": [
      {
        "text": "명당 추천",
        "link": "/commands/fun/best-place/"
      },
      {
        "text": "채널 추천",
        "link": "/commands/fun/channel/"
      },
      {
        "text": "알파카 교역 시뮬레이션",
        "link": "/commands/fun/octo/"
      },
      {
        "text": "그시절체 변환",
        "link": "/commands/fun/cyworld/"
      },
      {
        "text": "주사위·확률",
        "link": "/commands/fun/dice/"
      },
      {
        "text": "로또 번호 추천",
        "link": "/commands/fun/lotto/"
      },
      {
        "text": "애교체 변환",
        "link": "/commands/fun/love-late/"
      },
      {
        "text": "숫자야구",
        "link": "/commands/fun/number-baseball/"
      },
      {
        "text": "녜힁 제조기",
        "link": "/commands/fun/nyehuing/"
      },
      {
        "text": "러시안 룰렛",
        "link": "/commands/fun/russian-roulette/"
      },
      {
        "text": "캐치마인드",
        "link": "/commands/fun/catchmind/"
      },
      {
        "text": "몹퀴즈",
        "link": "/commands/fun/mob-quiz/"
      },
      {
        "text": "NPC 퀴즈",
        "link": "/commands/fun/npc-quiz/"
      },
      {
        "text": "선택·VS",
        "link": "/commands/fun/select/"
      },
      {
        "text": "노래퀴즈",
        "link": "/commands/fun/song-quiz/"
      },
      {
        "text": "타로 상담",
        "link": "/commands/fun/tarot/"
      },
      {
        "text": "타자게임",
        "link": "/commands/fun/typing-game/"
      }
    ]
  },
  {
    "text": "편의 기능",
    "collapsed": false,
    "items": [
      {
        "text": "D-day 관리",
        "link": "/commands/utility/dday/"
      },
      {
        "text": "음식 추천",
        "link": "/commands/utility/food-recommendations/"
      },
      {
        "text": "한강 수온",
        "link": "/commands/utility/hangang/"
      },
      {
        "text": "날씨",
        "link": "/commands/utility/weather/"
      },
      {
        "text": "수식 계산기",
        "link": "/commands/calculator/calculator/"
      }
    ]
  }
],
 outline:{label:'이 페이지에서'},docFooter:{prev:'이전',next:'다음'},darkModeSwitchLabel:'테마',sidebarMenuLabel:'메뉴',returnToTopLabel:'맨 위로',
 search:{provider:'local',options:{translations:{button:{buttonText:'검색',buttonAriaLabel:'문서 검색'},modal:{noResultsText:'검색 결과가 없어요.',resetButtonTitle:'검색어 지우기',footer:{selectText:'선택',navigateText:'이동',closeText:'닫기'}}}}}
 }
});

applySidebarBadges(baseConfig.themeConfig.sidebar, fileURLToPath(new URL('../', import.meta.url)));

const teekConfig = defineTeekConfig({
  ...baseConfig.themeConfig,
  teekHome: false,
  vpHome: false,
  pageStyle: 'card',
  themeSize: 'wide',
  homeCardListPosition: 'right',
  homeCardSort: ['topArticle', 'category', 'tag', 'friendLink', 'docAnalysis'],
  banner: {
    enabled: true,
    bgStyle: 'pure',
    pureBgColor: '#dff3ff',
    mask: false,
    textColor: '#164c68',
    name: '예티봇 사용설명서',
    description: '필요한 명령어를 찾고 바로 실행하세요',
    features: [
      { title: '전체 명령어', details: '공개 명령어를 분류별로 살펴보세요', link: '/commands/' },
      { title: '빠른 시작', details: '캐릭터 등록부터 차근차근 시작해요', link: '/start/quickstart/' },
      { title: '별칭 검색', details: '한국어 이름과 기호 별칭을 함께 찾아요', link: '/commands/' }
    ]
  },
  blogger: {
    name: '예티봇',
    slogan: '명령어를 찾고, 바로 써보세요',
    avatar: '/yetti-logo.png',
    shape: 'circle-rotate',
    circleSize: 96,
    status: { icon: '✨', title: '온라인 안내서' }
  },
  page: { pageSize: 8, layout: 'prev, pager, next' },
  windowTransition: false,
  viewTransition: { enabled: false },
  post: {
    postStyle: 'list',
    excerptPosition: 'bottom',
    showMore: true,
    moreLabel: '명령어 보기 →',
    coverImgMode: 'small',
    defaultCoverImg: ['/yetti-logo.png']
  },
  topArticle: { enabled: false },
  category: { enabled: false },
  tag: { enabled: false },
  friendLink: { enabled: false },
  docAnalysis: { enabled: false },
  articleAnalyze: {
    showInfo: true,
    showAuthor: false,
    showCreateDate: false,
    showCategory: false,
    showTag: false
  },
  articleUpdate: { enabled: false },
  breadcrumb: { enabled: true, homeLabel: '처음으로' },
  themeEnhance: { enabled: false },
  vitePlugins: {
    sidebar: false,
    permalink: false,
    mdH1: false,
    docAnalysis: false,
    autoFrontmatter: false
  }
});

export default defineConfig({
  ...baseConfig,
  ...teekConfig,
  head: baseConfig.head,
  vite: {
    ...teekConfig.vite,
    plugins: [...(teekConfig.vite?.plugins || []),  {
      // Teek 1.6.2 references unpublished social fonts. No social font icons are enabled here.
      name: 'omit-unused-teek-social-font', enforce: 'pre',
      transform(code, id) {
        if (id.includes('vitepress-theme-teek') && id.endsWith('.css')) {
          return code.replace(/@font-face\{font-family:iconfont;[^}]*\}/g, '');
        }
      }
    }]
  },
  themeConfig: {
    ...baseConfig.themeConfig,
    ...teekConfig.themeConfig
  }
});
