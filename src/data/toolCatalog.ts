import { ActiveTab } from '../types';

export interface ToolCatalogItem {
  id: string;
  tab: ActiveTab;
  subTab?: string;
  icon: string;
  nameKo: string;
  nameEn: string;
  descKo: string;
  descEn: string;
  pathKo: string;
  pathEn: string;
  keywords: string[];
  popularRank?: number;
}

export interface SidebarFolderNode {
  id: string;
  icon: string;
  nameKo: string;
  nameEn: string;
  tab?: ActiveTab;
  subTab?: string;
  badge?: string;
  children?: SidebarFolderNode[];
}

export const TOOL_CATALOG: ToolCatalogItem[] = [
  // ── 파일 > 사진 파일 ──
  {
    id: 'image-editor',
    tab: 'editor-image',
    icon: '🖼️',
    nameKo: 'PNG & 사진 편집기',
    nameEn: 'PNG & Photo Editor',
    descKo: '자동 누끼 따기, 투명 배경 지우개, 자르기, 모자이크, 도형 추가',
    descEn: 'Auto background cutout, transparent eraser, crop, mosaic, shapes',
    pathKo: '파일 > 사진 파일 > 편집기',
    pathEn: 'Files > Image Files > Editor',
    keywords: ['사진', '이미지', 'png', 'jpg', '누끼', '배경제거', '지우개', '자르기', 'crop', '모자이크', '편집'],
    popularRank: 1,
  },
  {
    id: 'image-compressor',
    tab: 'compressor',
    icon: '📉',
    nameKo: '이미지 · PDF 용량 압축기',
    nameEn: 'Image & PDF Compressor',
    descKo: 'PNG, JPG, WEBP 이미지와 PDF 용량을 화질 손실 없이 최대 80% 축소',
    descEn: 'Shrink PNG, JPG, WEBP and PDF file sizes up to 80% locally',
    pathKo: '파일 > 사진 파일 > 압축기',
    pathEn: 'Files > Image Files > Compressor',
    keywords: ['압축', '용량', '줄이기', '최적화', 'compress', 'png', 'jpg', 'webp', 'pdf', '다이어트'],
    popularRank: 2,
  },
  {
    id: 'file-converter',
    tab: 'converter',
    icon: '🔄',
    nameKo: '이미지 · 문서 형식 변환기',
    nameEn: 'File Format Converter',
    descKo: 'PNG ↔ JPG ↔ WEBP 변환, 이미지 여러 장을 PDF로 묶기, JSON/CSV 변환',
    descEn: 'Convert PNG/JPG/WEBP, merge images to PDF, JSON/CSV conversion',
    pathKo: '파일 > 사진 파일 > 형식 변환기',
    pathEn: 'Files > Image Files > Converter',
    keywords: ['변환', '포맷', 'convert', 'jpg', 'png', 'webp', 'pdf', 'csv', 'json', '확장자'],
  },

  // ── 파일 > PDF 문서 ──
  {
    id: 'pdf-editor',
    tab: 'editor-pdf',
    icon: '📄',
    nameKo: 'PDF 문서 편집기',
    nameEn: 'PDF Document Editor',
    descKo: 'PDF 페이지 회전·삭제·순서 변경, 그림판 주석, 형광펜, 화이트, 워터마크',
    descEn: 'Rotate/reorder/delete PDF pages, paint annotations, highlighter, watermark',
    pathKo: '파일 > PDF 문서 > 편집기',
    pathEn: 'Files > PDF Docs > Editor',
    keywords: ['pdf', '문서', '주석', '필기', '그림판', '회전', '삭제', '워터마크', '형광펜', '서명'],
    popularRank: 3,
  },

  // ── 파일 > 영상 · 음악 ──
  {
    id: 'media-converter',
    tab: 'media',
    icon: '🎬',
    nameKo: '영상 · 음악 변환기',
    nameEn: 'Video & Audio Converter',
    descKo: 'MP4, WEBM, GIF, MP3, WAV 등 미디어 포맷 브라우저 내 즉시 변환',
    descEn: 'Convert MP4, WEBM, GIF, MP3, WAV directly in your browser',
    pathKo: '파일 > 영상 · 음악 > 변환기',
    pathEn: 'Files > Media > Converter',
    keywords: ['영상', '동영상', '음악', '오디오', 'mp4', 'mp3', 'wav', 'gif', '변환', '미디어'],
  },
  {
    id: 'sheet-music-maker',
    tab: 'media',
    subTab: 'sheet',
    icon: '🎼',
    nameKo: '비디오 · 음악 악보 생성기',
    nameEn: 'Audio/Video to Sheet Music',
    descKo: '비디오(MP4/WEBM)나 음악(MP3/WAV)에서 음정을 추출해 오선보 악보 · PDF · MusicXML 생성',
    descEn: 'Transcribe pitch from video or audio into a readable musical score, PDF, and MusicXML',
    pathKo: '파일 > 영상 · 음악 > 악보 생성기',
    pathEn: 'Files > Media > Sheet Music Maker',
    keywords: ['악보', '오선보', '계이름', '도레미', '채보', '음악', '비디오', '피아노', 'sheet', 'musicxml', 'score'],
  },

  // ── 스마트 도구 ──
  {
    id: 'qr-studio',
    tab: 'tools',
    subTab: 'qr',
    icon: '📱',
    nameKo: 'QR 코드 스튜디오',
    nameEn: 'QR Code Studio',
    descKo: 'URL, Wi-Fi 자동 연결, 텍스트 QR 코드 커스텀 색상 생성 및 PNG 저장',
    descEn: 'Generate custom-color QR codes for URLs, Wi-Fi login, and text',
    pathKo: '스마트 도구 > 유틸리티 > QR 코드',
    pathEn: 'Smart Tools > Utilities > QR Code',
    keywords: ['qr', '큐알', '와이파이', 'wifi', '바코드', '링크', '공유'],
  },
  {
    id: 'password-gen',
    tab: 'tools',
    subTab: 'password',
    icon: '🔐',
    nameKo: '비밀번호 생성기',
    nameEn: 'Password Generator',
    descKo: '암호학적으로 안전한 강력 비밀번호 생성 및 강도 분석',
    descEn: 'Generate cryptographically strong passwords and check strength',
    pathKo: '스마트 도구 > 보안 > 비밀번호 생성기',
    pathEn: 'Smart Tools > Security > Password Generator',
    keywords: ['비밀번호', '패스워드', 'password', '보안', '암호', '랜덤'],
  },
  {
    id: 'text-json',
    tab: 'tools',
    subTab: 'text',
    icon: '📝',
    nameKo: '텍스트 & JSON 정렬기',
    nameEn: 'Text & JSON Formatter',
    descKo: '글자수/바이트 세기, JSON 포맷팅·압축, Base64/URL 인코딩',
    descEn: 'Word/character counter, JSON prettify/minify, Base64/URL encode',
    pathKo: '스마트 도구 > 개발 · 문서 > 텍스트 & JSON',
    pathEn: 'Smart Tools > Dev & Text > Text & JSON',
    keywords: ['글자수', '텍스트', 'json', '정렬', '포맷', 'base64', '인코딩', '디코딩'],
  },
  {
    id: 'unit-calc',
    tab: 'tools',
    subTab: 'calc',
    icon: '🧮',
    nameKo: '단위 계산기',
    nameEn: 'Unit Converter',
    descKo: '길이, 무게, 데이터 용량(KB/MB/GB), 온도 등 단위 즉시 변환',
    descEn: 'Instant conversion for length, weight, data size, and temperature',
    pathKo: '스마트 도구 > 계산 > 단위 계산기',
    pathEn: 'Smart Tools > Math > Unit Converter',
    keywords: ['단위', '계산기', '변환', '인치', 'cm', 'kg', 'gb', 'mb', '온도'],
  },
  {
    id: 'quick-notes',
    tab: 'tools',
    subTab: 'notes',
    icon: '📒',
    nameKo: '빠른 메모 & 투두',
    nameEn: 'Quick Notes & Todo',
    descKo: '브라우저 자동 저장 스크래치패드 메모장 및 할 일 체크리스트',
    descEn: 'Auto-saving browser scratchpad and interactive todo checklist',
    pathKo: '스마트 도구 > 생산성 > 메모 & 투두',
    pathEn: 'Smart Tools > Productivity > Notes & Todo',
    keywords: ['메모', '노트', '투두', '할일', '체크리스트', 'note', 'todo'],
  },
  {
    id: 'random-names',
    tab: 'tools',
    subTab: 'names',
    icon: '🎲',
    nameKo: '랜덤 이름 생성기',
    nameEn: 'Random Name Generator',
    descKo: '한국/영어 이름, 감성 닉네임, 게임 ID, 브랜드·프로젝트명 즉시 생성',
    descEn: 'Generate Korean/English names, gamer handles, and brand names',
    pathKo: '스마트 도구 > 아이디어 > 랜덤 이름 생성기',
    pathEn: 'Smart Tools > Ideas > Random Names',
    keywords: ['랜덤', '이름', '닉네임', '작명', '브랜드', '아이디', 'name', 'random', '생성기'],
  },

  // ── 재미 & 설치 ──
  {
    id: 'gif-search',
    tab: 'fun',
    subTab: 'gif-search',
    icon: '🔍',
    nameKo: 'GIF 검색기',
    nameEn: 'GIF Search',
    descKo: 'API 키 없이 움직이는 GIF 무료 검색 · 저장 · URL 복사 · PetPet 연동',
    descEn: 'Search animated GIFs for free, download, copy URL, or send to PetPet',
    pathKo: '재미 도구 > GIF > GIF 검색기',
    pathEn: 'Fun Tools > GIF > GIF Search',
    keywords: ['gif', '움짤', '검색', '밈', 'meme', 'giphy', '이모티콘'],
    popularRank: 5,
  },
  {
    id: 'petpet-gif',
    tab: 'fun',
    subTab: 'petpet',
    icon: '🐾',
    nameKo: 'PetPet GIF 생성기',
    nameEn: 'PetPet GIF Generator',
    descKo: '사진을 업로드해 귀여운 쓰다듬기 PetPet 밈 GIF 제작',
    descEn: 'Create cute head-patting PetPet meme GIFs from any image',
    pathKo: '재미 도구 > GIF > PetPet 생성기',
    pathEn: 'Fun Tools > GIF > PetPet Generator',
    keywords: ['petpet', '쓰다듬기', '움짤', 'gif', '생성기', '짤', '디스코드'],
  },
  {
    id: 'mc-seed-map',
    tab: 'fun',
    subTab: 'seed-map',
    icon: '🗺️',
    nameKo: '마인크래프트 시드 맵 뷰어',
    nameEn: 'Minecraft Seed Map Viewer',
    descKo: '마크 시드 입력으로 바이옴 지형, 마을·차원문·고대 도시 등 구조물 좌표 미리보기',
    descEn: 'Preview Minecraft biomes and structure coordinates from any world seed',
    pathKo: '재미 & 시스템 > 마크 시드 맵',
    pathEn: 'Fun & System > MC Seed Map',
    keywords: ['마크', '마인크래프트', '시드', '맵', '지도', '바이옴', '마을', '청크', 'minecraft', 'seed', 'map'],
  },
  {
    id: 'guidebook-library',
    tab: 'guidebook',
    icon: '📚',
    nameKo: '컴퓨터 팁 · 단축키 가이드북',
    nameEn: 'PC Tips & Shortcut Guidebooks',
    descKo: 'PC 속도 관리, 보안·피싱 예방, 파일·웹 꿀팁, 윈도우 단축키 총정리 가이드북 열람 및 다운로드',
    descEn: 'Read and download guidebooks on PC speed, security, file/web tips, and Windows shortcuts',
    pathKo: '재미 & 시스템 > 가이드북 서재',
    pathEn: 'Fun & System > Guidebooks',
    keywords: ['가이드북', '책', '단축키', '컴퓨터', '팁', '꿀팁', '윈도우', '보안', '속도', 'guidebook', 'tips'],
    popularRank: 4,
  },
  {
    id: 'elementary-quiz',
    tab: 'quiz',
    icon: '📝',
    nameKo: '초등 과목별 문제 출제기',
    nameEn: 'Elementary Quiz Maker',
    descKo: '수학 기초 연산(무한 랜덤 출제) 및 국어·영어·사회·과학 문제은행 출제·채점·시험지 저장',
    descEn: 'Unlimited math drills plus Korean, English, Social Studies & Science quiz worksheets',
    pathKo: '재미 & 시스템 > 초등 문제 출제기',
    pathEn: 'Fun & System > Elementary Quiz',
    keywords: ['초등', '초등학교', '문제', '출제', '수학', '연산', '국어', '영어', '사회', '과학', '시험지', 'quiz'],
  },
];

export const TOP_POPULAR_TOOLS: ToolCatalogItem[] = TOOL_CATALOG.filter(
  (t) => typeof t.popularRank === 'number'
).sort((a, b) => (a.popularRank ?? 99) - (b.popularRank ?? 99));

export const SIDEBAR_FOLDER_TREE: SidebarFolderNode[] = [
  {
    id: 'folder-files',
    icon: '📁',
    nameKo: '파일',
    nameEn: 'Files',
    children: [
      {
        id: 'folder-images',
        icon: '📂',
        nameKo: '사진 파일',
        nameEn: 'Image Files',
        children: [
          { id: 'n-img-edit', icon: '🖼️', nameKo: '편집기 (PNG/사진)', nameEn: 'Photo Editor', tab: 'editor-image' },
          { id: 'n-img-comp', icon: '📉', nameKo: '압축기', nameEn: 'Compressor', tab: 'compressor' },
          { id: 'n-img-conv', icon: '🔄', nameKo: '형식 변환기', nameEn: 'Converter', tab: 'converter' },
        ],
      },
      {
        id: 'folder-pdf',
        icon: '📂',
        nameKo: 'PDF 문서',
        nameEn: 'PDF Docs',
        children: [
          { id: 'n-pdf-edit', icon: '📄', nameKo: 'PDF 편집 · 주석', nameEn: 'PDF Editor', tab: 'editor-pdf' },
          { id: 'n-pdf-comp', icon: '📉', nameKo: 'PDF 압축', nameEn: 'PDF Compress', tab: 'compressor' },
          { id: 'n-pdf-hub', icon: '✂️', nameKo: '파일 편집소 홈', nameEn: 'Editor Hub', tab: 'editor' },
        ],
      },
      {
        id: 'folder-media',
        icon: '📂',
        nameKo: '영상 · 음악',
        nameEn: 'Media',
        children: [
          { id: 'n-media-conv', icon: '🎬', nameKo: '영상·음악 변환기', nameEn: 'Media Converter', tab: 'media' },
          { id: 'n-sheet-music', icon: '🎼', nameKo: '악보 생성기', nameEn: 'Sheet Music Maker', tab: 'media', subTab: 'sheet' },
        ],
      },
    ],
  },
  {
    id: 'folder-smart',
    icon: '📁',
    nameKo: '스마트 도구',
    nameEn: 'Smart Tools',
    children: [
      { id: 'n-qr', icon: '📱', nameKo: 'QR 코드 스튜디오', nameEn: 'QR Code Studio', tab: 'tools', subTab: 'qr' },
      { id: 'n-pw', icon: '🔐', nameKo: '비밀번호 생성기', nameEn: 'Password Gen', tab: 'tools', subTab: 'password' },
      { id: 'n-txt', icon: '📝', nameKo: '텍스트 & JSON', nameEn: 'Text & JSON', tab: 'tools', subTab: 'text' },
      { id: 'n-calc', icon: '🧮', nameKo: '단위 계산기', nameEn: 'Unit Converter', tab: 'tools', subTab: 'calc' },
      { id: 'n-note', icon: '📒', nameKo: '빠른 메모 & 투두', nameEn: 'Notes & Todo', tab: 'tools', subTab: 'notes' },
      { id: 'n-name', icon: '🎲', nameKo: '랜덤 이름 생성기', nameEn: 'Random Names', tab: 'tools', subTab: 'names' },
    ],
  },
  {
    id: 'folder-fun',
    icon: '📁',
    nameKo: '재미 & 시스템',
    nameEn: 'Fun & System',
    children: [
      {
        id: 'folder-gif',
        icon: '📂',
        nameKo: 'GIF 스튜디오',
        nameEn: 'GIF Studio',
        children: [
          { id: 'n-gif-search', icon: '🔍', nameKo: 'GIF 검색기', nameEn: 'GIF Search', tab: 'fun', subTab: 'gif-search' },
          { id: 'n-petpet', icon: '🐾', nameKo: 'PetPet GIF 생성기', nameEn: 'PetPet Maker', tab: 'fun', subTab: 'petpet' },
        ],
      },
      { id: 'n-seed-map', icon: '🗺️', nameKo: '마크 시드 맵 뷰어', nameEn: 'MC Seed Map', tab: 'fun', subTab: 'seed-map' },
      { id: 'n-guidebook', icon: '📚', nameKo: '컴퓨터 팁 가이드북', nameEn: 'PC Tips Guidebooks', tab: 'guidebook' },
      { id: 'n-quiz', icon: '📝', nameKo: '초등 문제 출제기', nameEn: 'Elementary Quiz', tab: 'quiz' },
    ],
  },
];
