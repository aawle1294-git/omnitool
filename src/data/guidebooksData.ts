export interface GuideTipItem {
  keys?: string[]; // e.g. ['Win', 'Shift', 'S']
  titleKo: string;
  titleEn: string;
  descKo: string;
  descEn: string;
}

export interface GuideChapter {
  id: string;
  titleKo: string;
  titleEn: string;
  items: GuideTipItem[];
}

export interface GuideBook {
  id: string;
  category: 'windows' | 'browser' | 'office' | 'security' | 'dev' | 'mac';
  icon: string;
  badgeKo: string;
  badgeEn: string;
  titleKo: string;
  titleEn: string;
  subtitleKo: string;
  subtitleEn: string;
  coverGradient: string;
  spineColor: string;
  accentText: string;
  chapters: GuideChapter[];
}

export const GUIDEBOOKS: GuideBook[] = [
  {
    id: 'windows-shortcuts',
    category: 'windows',
    icon: '🪟',
    badgeKo: '필수 바이블',
    badgeEn: 'ESSENTIAL',
    titleKo: 'Windows 10/11 단축키 바이블',
    titleEn: 'Windows 10/11 Shortcut Bible',
    subtitleKo: '캡처, 클립보드, 창 분할, 가상 데스크톱까지 업무 속도를 2배 높이는 핵심 단축키',
    subtitleEn: 'Double your speed with screenshots, clipboard history, window snapping, and virtual desktops',
    coverGradient: 'from-blue-600 via-indigo-600 to-blue-800',
    spineColor: 'bg-blue-900',
    accentText: 'text-blue-100',
    chapters: [
      {
        id: 'win-capture-clip',
        titleKo: '1장. 화면 캡처 & 클립보드',
        titleEn: 'Ch 1. Screen Capture & Clipboard',
        items: [
          {
            keys: ['Win', 'Shift', 'S'],
            titleKo: '원하는 영역 즉시 캡처 (캡처 도구)',
            titleEn: 'Instant Region Screenshot (Snipping Tool)',
            descKo: '사각형, 자유형, 창, 전체 화면을 바로 선택해 클립보드에 복사합니다.',
            descEn: 'Capture rectangular, freeform, window, or full-screen snips straight to clipboard.',
          },
          {
            keys: ['Win', 'V'],
            titleKo: '클립보드 기록 (이전에 복사한 내용 보기)',
            titleEn: 'Clipboard History',
            descKo: '방금 전 복사한 텍스트와 이미지를 최대 25개까지 다시 꺼내 붙여넣을 수 있습니다.',
            descEn: 'Access your recent copied text and images instead of only the last item.',
          },
          {
            keys: ['Win', '.'],
            titleKo: '이모지 · 특수문자 · GIF 입력창',
            titleEn: 'Emoji & Symbol Picker',
            descKo: '어떤 프로그램에서든 즉시 이모지(😊), 특수기호(★, →), 카오모지를 입력합니다.',
            descEn: 'Insert emojis, symbols, and kaomoji anywhere in Windows.',
          },
          {
            keys: ['Win', 'Alt', 'R'],
            titleKo: '현재 창 화면 녹화 시작/중지',
            titleEn: 'Start/Stop Screen Recording',
            descKo: '별도 프로그램 없이 Xbox Game Bar로 현재 앱 화면을 MP4로 녹화합니다.',
            descEn: 'Record the active app window to MP4 without third-party software.',
          },
        ],
      },
      {
        id: 'win-window-mgmt',
        titleKo: '2장. 창 배치 & 멀티태스킹',
        titleEn: 'Ch 2. Window Snapping & Multitasking',
        items: [
          {
            keys: ['Win', '← / →'],
            titleKo: '화면 좌우 2분할 스냅',
            titleEn: 'Snap Window Left / Right',
            descKo: '두 개의 창을 화면 양쪽에 정확히 반반씩 배치해 비교 작업을 할 때 필수입니다.',
            descEn: 'Tile two windows side-by-side cleanly for comparison work.',
          },
          {
            keys: ['Win', 'D'],
            titleKo: '모든 창 최소화 / 바탕화면 보기',
            titleEn: 'Show / Hide Desktop',
            descKo: '열려 있는 모든 창을 한 번에 내리고, 다시 누르면 원래대로 복구합니다.',
            descEn: 'Minimize all windows at once; press again to restore them.',
          },
          {
            keys: ['Win', 'Ctrl', 'D'],
            titleKo: '새 가상 데스크톱 만들기',
            titleEn: 'Create New Virtual Desktop',
            descKo: '업무용 화면과 개인용 화면을 완전히 분리합니다. 이동은 Win + Ctrl + ← / → 입니다.',
            descEn: 'Separate work and personal spaces. Switch with Win + Ctrl + Left/Right.',
          },
          {
            keys: ['Win', 'L'],
            titleKo: '즉시 PC 화면 잠금',
            titleEn: 'Instant Lock PC',
            descKo: '자리에서 일어날 때 0.1초 만에 화면을 잠가 보안을 유지합니다.',
            descEn: 'Lock your screen immediately when stepping away from your desk.',
          },
        ],
      },
      {
        id: 'win-system',
        titleKo: '3장. 탐색기 & 시스템 응급 처치',
        titleEn: 'Ch 3. Explorer & System Rescue',
        items: [
          {
            keys: ['Ctrl', 'Shift', 'Esc'],
            titleKo: '작업 관리자 바로 열기',
            titleEn: 'Open Task Manager Directly',
            descKo: 'Ctrl+Alt+Del을 거치지 않고 곧바로 응답 없는 프로그램을 종료할 수 있습니다.',
            descEn: 'Jump straight to Task Manager without the security screen.',
          },
          {
            keys: ['Win', 'E'],
            titleKo: '파일 탐색기 새 창 열기',
            titleEn: 'Open File Explorer',
            descKo: '작업 표시줄을 클릭할 필요 없이 어디서나 새 탐색기 창을 엽니다.',
            descEn: 'Launch a new File Explorer window from anywhere.',
          },
          {
            keys: ['Win', 'Ctrl', 'Shift', 'B'],
            titleKo: '그래픽 드라이버 즉시 재시작',
            titleEn: 'Restart Graphics Driver',
            descKo: '화면이 검게 멈추거나 깜빡일 때 재부팅 없이 GPU 드라이버만 리셋합니다.',
            descEn: 'Reset your GPU driver without rebooting when the display freezes.',
          },
        ],
      },
    ],
  },
  {
    id: 'browser-mastery',
    category: 'browser',
    icon: '🌐',
    badgeKo: '웹 생산성',
    badgeEn: 'BROWSER PRO',
    titleKo: '크롬 · 엣지 브라우저 마스터북',
    titleEn: 'Chrome & Edge Mastery Book',
    subtitleKo: '실수로 닫은 탭 복구부터 탭 정리, 초고속 검색까지 웹 서핑 필수 비법',
    subtitleEn: 'Reopen closed tabs, jump to address bar, manage tabs, and browse like a pro',
    coverGradient: 'from-emerald-600 via-teal-600 to-emerald-800',
    spineColor: 'bg-emerald-950',
    accentText: 'text-emerald-100',
    chapters: [
      {
        id: 'br-tabs',
        titleKo: '1장. 탭 제어 핵심 단축키',
        titleEn: 'Ch 1. Essential Tab Controls',
        items: [
          {
            keys: ['Ctrl', 'Shift', 'T'],
            titleKo: '방금 닫은 탭 되살리기',
            titleEn: 'Reopen Closed Tab',
            descKo: '실수로 창이나 탭을 닫았을 때 누르면 이전 페이지와 스크롤 위치까지 복구됩니다.',
            descEn: 'Restore the last closed tab or entire window immediately.',
          },
          {
            keys: ['Ctrl', 'L'],
            titleKo: '주소창으로 바로 이동 & 전체 선택',
            titleEn: 'Focus Address Bar',
            descKo: '마우스로 주소창을 클릭하지 않고 바로 새 URL이나 검색어를 입력할 수 있습니다.',
            descEn: 'Select the URL bar instantly to type a new address or search.',
          },
          {
            keys: ['Ctrl', '1 ~ 8'],
            titleKo: 'N번째 탭으로 즉시 점프',
            titleEn: 'Jump to Tab 1–8',
            descKo: 'Ctrl+9를 누르면 열려 있는 가장 마지막 탭으로 이동합니다.',
            descEn: 'Switch to specific tabs by index; Ctrl+9 jumps to the last tab.',
          },
          {
            keys: ['Ctrl', 'Shift', 'N'],
            titleKo: '시크릿(InPrivate) 창 열기',
            titleEn: 'Open Incognito Window',
            descKo: '로그인 세션이나 기록이 남지 않는 새 브라우저 창을 엽니다.',
            descEn: 'Open a clean private window without saved cookies or history.',
          },
        ],
      },
      {
        id: 'br-tips',
        titleKo: '2장. 숨겨진 꿀팁 기능',
        titleEn: 'Ch 2. Hidden Power Tips',
        items: [
          {
            keys: ['Ctrl', 'Shift', 'R'],
            titleKo: '캐시 무시하고 강력 새로고침',
            titleEn: 'Hard Reload (Bypass Cache)',
            descKo: '웹사이트가 업데이트되었는데 옛날 화면이 보일 때 캐시를 비우고 다시 불러옵니다.',
            descEn: 'Reload the page ignoring cached files when a site looks outdated.',
          },
          {
            keys: ['Space / Shift+Space'],
            titleKo: '웹페이지 한 화면씩 아래/위로 스크롤',
            titleEn: 'Scroll Page Down / Up',
            descKo: '긴 글을 읽을 때 마우스 휠 대신 스페이스바 한 번으로 깔끔하게 넘깁니다.',
            descEn: 'Scroll smoothly one viewport at a time while reading articles.',
          },
          {
            titleKo: '마우스 휠 클릭(가운데 버튼) 활용',
            titleEn: 'Middle-Click Links & Tabs',
            descKo: '링크를 휠 클릭하면 백그라운드 새 탭으로 열리고, 탭 위에서 휠 클릭하면 그 탭이 닫힙니다.',
            descEn: 'Middle-click any link to open in background; middle-click any tab to close it.',
          },
        ],
      },
    ],
  },
  {
    id: 'office-docs',
    category: 'office',
    icon: '📑',
    badgeKo: '문서 · 엑셀',
    badgeEn: 'OFFICE TIPS',
    titleKo: '문서 · 엑셀 · 노션 치트시트',
    titleEn: 'Docs, Excel & Notion Cheat Sheet',
    subtitleKo: '서식 복사, 텍스트만 붙여넣기, 엑셀 빠른 채우기 등 칼퇴를 부르는 문서 팁',
    subtitleEn: 'Plain-text paste, format painter, Excel flash fill, and Markdown shortcuts',
    coverGradient: 'from-amber-500 via-orange-600 to-amber-800',
    spineColor: 'bg-orange-950',
    accentText: 'text-amber-100',
    chapters: [
      {
        id: 'off-universal',
        titleKo: '1장. 모든 문서 공통 마법 단축키',
        titleEn: 'Ch 1. Universal Document Magic',
        items: [
          {
            keys: ['Ctrl', 'Shift', 'V'],
            titleKo: '서식 없이 텍스트만 붙여넣기',
            titleEn: 'Paste Plain Text (No Formatting)',
            descKo: '웹에서 복사한 글자의 이상한 배경색·글꼴을 싹 빼고 깔끔한 글자만 붙입니다.',
            descEn: 'Strip unwanted fonts, colors, and sizes when pasting from the web.',
          },
          {
            keys: ['Ctrl', 'Z / Y'],
            titleKo: '실행 취소 & 다시 실행',
            titleEn: 'Undo & Redo',
            descKo: '실수로 지운 내용을 되돌리거나(Ctrl+Z), 되돌린 것을 다시 적용(Ctrl+Y)합니다.',
            descEn: 'Step backward or forward through your edit history.',
          },
          {
            keys: ['Ctrl', 'F / H'],
            titleKo: '찾기 및 한 번에 바꾸기',
            titleEn: 'Find & Replace',
            descKo: '긴 문서에서 특정 단어를 찾고(Ctrl+F) 다른 단어로 일괄 치환(Ctrl+H)합니다.',
            descEn: 'Locate text (Ctrl+F) or bulk-replace words across the document (Ctrl+H).',
          },
        ],
      },
      {
        id: 'off-excel',
        titleKo: '2장. 엑셀(Excel) 실무 핵심',
        titleEn: 'Ch 2. Excel Essentials',
        items: [
          {
            keys: ['Ctrl', 'E'],
            titleKo: '빠른 채우기 (Flash Fill)',
            titleEn: 'Flash Fill Pattern',
            descKo: '예시 1~2개만 입력하고 Ctrl+E를 누르면 이름 분리·전화번호 포맷 등을 자동으로 채워줍니다.',
            descEn: 'Type 1-2 examples and let Excel auto-fill the rest of the column.',
          },
          {
            keys: ['Alt', '='],
            titleKo: '자동 합계(SUM) 즉시 입력',
            titleEn: 'AutoSum',
            descKo: '숫자 열 아래 셀에서 누르면 자동으로 SUM 범위를 잡아 합계를 계산합니다.',
            descEn: 'Automatically insert a SUM formula for adjacent numbers.',
          },
          {
            keys: ['Ctrl', ';'],
            titleKo: '오늘 날짜 즉시 입력',
            titleEn: 'Insert Today’s Date',
            descKo: '현재 날짜를 빠르게 입력합니다. 현재 시간은 Ctrl + Shift + ; 입니다.',
            descEn: 'Insert current date; press Ctrl+Shift+; for current time.',
          },
        ],
      },
    ],
  },
  {
    id: 'pc-optimization',
    category: 'security',
    icon: '🛡️',
    badgeKo: '최적화 · 보안',
    badgeEn: 'PC CARE',
    titleKo: 'PC 속도 최적화 & 보안 가이드북',
    titleEn: 'PC Speed & Security Handbook',
    subtitleKo: '느려진 컴퓨터 살리기, 시작 프로그램 정리, 랜섬웨어·피싱 예방법',
    subtitleEn: 'Speed up slow PCs, clean startup apps, and protect against phishing & malware',
    coverGradient: 'from-rose-600 via-pink-600 to-rose-800',
    spineColor: 'bg-rose-950',
    accentText: 'text-rose-100',
    chapters: [
      {
        id: 'sec-speed',
        titleKo: '1장. 부팅 & 컴퓨터 속도 2배 올리기',
        titleEn: 'Ch 1. Boost Boot & System Speed',
        items: [
          {
            keys: ['Ctrl', 'Shift', 'Esc'],
            titleKo: '불필요한 시작 프로그램 끄기',
            titleEn: 'Disable Heavy Startup Apps',
            descKo: '작업 관리자 → [시작 앱] 탭에서 부팅 시 자동 실행되는 무거운 앱을 [사용 안 함]으로 바꾸세요.',
            descEn: 'Open Task Manager > Startup apps and disable apps you do not need at boot.',
          },
          {
            keys: ['Win', 'R'],
            titleKo: '임시 파일 정리 (%temp%)',
            titleEn: 'Clean Temp Files (%temp%)',
            descKo: 'Win+R 실행창에 %temp%를 입력해 쌓여있는 불필요한 임시 캐시 파일을 비워 용량을 확보하세요.',
            descEn: 'Run %temp% via Win+R to clear leftover temporary cache files safely.',
          },
          {
            titleKo: 'SSD 여유 공간 15~20% 유지하기',
            titleEn: 'Keep 15–20% SSD Free Space',
            descKo: '저장공간이 90% 이상 차면 SSD 속도가 급격히 느려집니다. 최소 15% 이상 여유를 두세요.',
            descEn: 'SSDs slow down significantly when nearly full; keep at least 15% free.',
          },
        ],
      },
      {
        id: 'sec-safety',
        titleKo: '2장. 필수 보안 습관 3가지',
        titleEn: 'Ch 2. 3 Must-Have Security Habits',
        items: [
          {
            titleKo: '공식 패키지 관리자(Winget)로 프로그램 설치',
            titleEn: 'Install Apps via Official Winget',
            descKo: '블로그나 출처 불명의 설치 파일 대신 Microsoft 공식 Winget(AllDesk 설치 마법사)을 쓰면 애드웨어를 막을 수 있습니다.',
            descEn: 'Avoid bundled adware by using Microsoft Winget or official vendor sites.',
          },
          {
            titleKo: '파일 확장자 표시 켜두기',
            titleEn: 'Always Show File Extensions',
            descKo: '탐색기 [보기 > 표시 > 파일 확장명]을 켜두면 "문서.pdf.exe" 같은 위장 악성파일을 즉시 구별할 수 있습니다.',
            descEn: 'Spot disguised malware like "invoice.pdf.exe" by enabling file extensions.',
          },
          {
            titleKo: '중요 문서 3-2-1 백업 원칙',
            titleEn: '3-2-1 Backup Rule',
            descKo: '중요한 파일은 원본 외에 클라우드(Google Drive/OneDrive)나 외장하드 등 2곳 이상에 분산 보관하세요.',
            descEn: 'Keep copies on at least 2 different media, with 1 offsite/cloud backup.',
          },
        ],
      },
    ],
  },
  {
    id: 'dev-terminal',
    category: 'dev',
    icon: '💻',
    badgeKo: '개발자 필독',
    badgeEn: 'DEV GUIDE',
    titleKo: 'VS Code & 터미널 생산성 북',
    titleEn: 'VS Code & Terminal Playbook',
    subtitleKo: '다중 커서 편집, 빠른 파일 검색, Git 및 PowerShell 필수 커맨드 모음',
    subtitleEn: 'Multi-cursor editing, quick file jump, Git, and PowerShell productivity tips',
    coverGradient: 'from-violet-600 via-purple-700 to-indigo-900',
    spineColor: 'bg-purple-950',
    accentText: 'text-violet-100',
    chapters: [
      {
        id: 'dev-vscode',
        titleKo: '1장. VS Code 코딩 속도 3배 단축키',
        titleEn: 'Ch 1. VS Code Power Shortcuts',
        items: [
          {
            keys: ['Ctrl', 'P'],
            titleKo: '파일 이름으로 즉시 열기',
            titleEn: 'Quick Open File',
            descKo: '폴더 트리를 뒤지지 않고 파일명 몇 글자만 입력해 바로 해당 파일로 점프합니다.',
            descEn: 'Jump to any file in the project by typing part of its name.',
          },
          {
            keys: ['Ctrl', 'D'],
            titleKo: '같은 단어 하나씩 추가 선택 (다중 커서)',
            titleEn: 'Select Next Occurrence',
            descKo: '변수명이나 태그를 선택한 뒤 Ctrl+D를 누를 때마다 다음 일치 항목을 동시에 편집합니다.',
            descEn: 'Add the next match to your selection for simultaneous multi-cursor edits.',
          },
          {
            keys: ['Alt', '↑ / ↓'],
            titleKo: '현재 줄 위/아래로 이동',
            titleEn: 'Move Line Up / Down',
            descKo: '잘라내기·붙여넣기 없이 코드 한 줄(또는 블록)을 위아래로 부드럽게 옮깁니다.',
            descEn: 'Shift the current line or selected block up/down without cut & paste.',
          },
          {
            keys: ['Ctrl', '`'],
            titleKo: '내장 터미널 열기/닫기',
            titleEn: 'Toggle Integrated Terminal',
            descKo: '코드 작성 중 즉시 하단 터미널을 열고 명령어를 실행할 수 있습니다.',
            descEn: 'Show or hide the bottom terminal panel instantly.',
          },
        ],
      },
    ],
  },
  {
    id: 'mac-transition',
    category: 'mac',
    icon: '🍎',
    badgeKo: 'macOS 가이드',
    badgeEn: 'MAC GUIDE',
    titleKo: '맥북(macOS) 핵심 단축키 가이드',
    titleEn: 'macOS Essential Shortcuts Guide',
    subtitleKo: '윈도우에서 맥으로 넘어온 분들을 위한 Command/Option 대응표와 트랙패드 팁',
    subtitleEn: 'Command/Option equivalents for Windows switchers plus trackpad & Spotlight tips',
    coverGradient: 'from-slate-700 via-zinc-800 to-neutral-950',
    spineColor: 'bg-black',
    accentText: 'text-zinc-200',
    chapters: [
      {
        id: 'mac-basics',
        titleKo: '1장. 윈도우 → 맥 핵심 대응표',
        titleEn: 'Ch 1. Windows-to-Mac Key Map',
        items: [
          {
            keys: ['Cmd', 'Space'],
            titleKo: 'Spotlight 검색 (앱 · 파일 · 계산기)',
            titleEn: 'Spotlight Search',
            descKo: '앱 실행, 파일 찾기, 단위/환율 계산까지 맥 어디서든 한 번에 해결합니다.',
            descEn: 'Launch apps, find files, and run quick calculations from anywhere.',
          },
          {
            keys: ['Cmd', 'Shift', '4'],
            titleKo: '원하는 영역 스크린샷 캡처',
            titleEn: 'Capture Selected Area',
            descKo: '스페이스바를 한 번 더 누르면 특정 창 전체를 깔끔한 그림자와 함께 캡처합니다.',
            descEn: 'Press Space afterward to capture a single window cleanly.',
          },
          {
            keys: ['Cmd', 'Option', 'V'],
            titleKo: '파일 잘라내기 후 붙여넣기 (이동)',
            titleEn: 'Move File (Cut & Paste)',
            descKo: '맥에서는 Cmd+C로 복사한 뒤, 이동할 폴더에서 Cmd+Option+V를 누르면 이동됩니다.',
            descEn: 'Copy with Cmd+C, then move the file cleanly with Cmd+Option+V.',
          },
          {
            keys: ['Cmd', 'Q'],
            titleKo: '앱 완전히 종료하기',
            titleEn: 'Quit App Completely',
            descKo: '빨간 X 버튼은 창만 닫습니다. 앱 자체를 끄려면 Cmd+Q를 누르세요.',
            descEn: 'The red close button only closes the window; Cmd+Q quits the app.',
          },
        ],
      },
    ],
  },
];
