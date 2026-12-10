export interface GuideTipItem {
  keys?: string[];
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
  category: 'tips' | 'speed' | 'security' | 'browser' | 'files' | 'shortcuts';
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
    id: 'pc-hidden-tips',
    category: 'tips',
    icon: '💡',
    badgeKo: '초고수 꿀팁',
    badgeEn: 'PRO TIPS',
    titleKo: '컴퓨터 초고수 숨은 꿀팁 백과',
    titleEn: 'Hidden PC Power-User Tips',
    subtitleKo: '윈도우 예약 종료, 파일 일괄 이름 변경, 갓모드 제어판 등 알면 인생이 편해지는 실전 팁',
    subtitleEn: 'Auto-shutdown timers, bulk file renaming, God Mode, and everyday Windows tricks',
    coverGradient: 'from-amber-500 via-orange-600 to-amber-800',
    spineColor: 'bg-orange-950',
    accentText: 'text-amber-100',
    chapters: [
      {
        id: 'tips-daily',
        titleKo: '1장. 매일 써먹는 윈도우 숨은 기능',
        titleEn: 'Ch 1. Everyday Hidden Windows Features',
        items: [
          {
            titleKo: '원하는 시간 뒤 컴퓨터 자동 종료 예약하기',
            titleEn: 'Schedule Automatic PC Shutdown',
            descKo: 'Win+R 실행창에 "shutdown -s -t 3600"을 입력하면 1시간(3600초) 뒤 PC가 자동 종료됩니다. 취소는 "shutdown -a"입니다.',
            descEn: 'Run "shutdown -s -t 3600" via Win+R to shut down after 1 hour. Cancel anytime with "shutdown -a".',
          },
          {
            titleKo: '파일 100개 이름 한 번에 번호 매겨 바꾸기',
            titleEn: 'Bulk Rename Multiple Files in 1 Second',
            descKo: '탐색기에서 여러 파일을 모두 선택(Ctrl+A)한 뒤 F2를 누르고 이름 하나만 입력하면 자동으로 (1), (2), (3)... 번호가 붙습니다.',
            descEn: 'Select all files, press F2, type one name, and Windows auto-numbers them (1), (2), (3)...',
          },
          {
            titleKo: 'Shift + 우클릭으로 숨겨진 메뉴 열기',
            titleEn: 'Shift + Right-Click for Extended Menu',
            descKo: '파일이나 폴더 위에서 Shift를 누른 채 우클릭하면 "경로로 복사" 및 "여기에 PowerShell/터미널 열기" 메뉴가 바로 나타납니다.',
            descEn: 'Hold Shift while right-clicking a file or folder to reveal "Copy as path" and "Open Terminal here".',
          },
          {
            titleKo: '모든 윈도우 설정을 한곳에 모으는 "갓모드(GodMode)" 폴더',
            titleEn: 'Create a "GodMode" All-Settings Folder',
            descKo: '바탕화면에 새 폴더를 만들고 이름을 "GodMode.{ED7BA470-8E54-465E-825C-99712043E01C}"로 바꾸면 200개 이상의 고급 설정이 한 폴더에 모입니다.',
            descEn: 'Rename a new folder to GodMode.{ED7BA470-8E54-465E-825C-99712043E01C} to access 200+ system controls.',
          },
        ],
      },
      {
        id: 'tips-troubleshoot',
        titleKo: '2장. 컴퓨터가 버벅일 때 응급 대처 팁',
        titleEn: 'Ch 2. Quick Troubleshooting Tricks',
        items: [
          {
            titleKo: '화면만 멈추고 마우스가 안 움직일 때 그래픽만 재시작',
            titleEn: 'Restart Frozen Display Without Rebooting',
            descKo: '전원 버튼을 길게 누르기 전에 Win + Ctrl + Shift + B를 눌러보세요. 화면이 한 번 깜빡이며 그래픽 드라이버만 1초 만에 재시작됩니다.',
            descEn: 'Before force-restarting, press Win+Ctrl+Shift+B to reset only the graphics driver.',
          },
          {
            titleKo: '웹사이트 글씨가 흐리거나 옛날 화면이 뜰 때',
            titleEn: 'Fix Outdated or Broken Webpages',
            descKo: '일반 새로고침(F5) 대신 Ctrl + Shift + R(강력 새로고침)을 누르면 브라우저 캐시를 무시하고 최신 화면을 새로 받아옵니다.',
            descEn: 'Use Ctrl+Shift+R instead of F5 to bypass browser cache and fetch the latest page.',
          },
        ],
      },
    ],
  },
  {
    id: 'pc-speed-cleanup',
    category: 'speed',
    icon: '🚀',
    badgeKo: '성능 · 청소',
    badgeEn: 'SPEED & CLEAN',
    titleKo: '느려진 PC 부활 & 저장공간 대청소 팁',
    titleEn: 'PC Speed Boost & Cleanup Guide',
    subtitleKo: '부팅 속도 2배 올리기, C드라이브 용량 확보, SSD 수명 관리까지',
    subtitleEn: 'Faster boot times, reclaiming C: drive space, and SSD health tips',
    coverGradient: 'from-emerald-600 via-teal-600 to-emerald-800',
    spineColor: 'bg-emerald-950',
    accentText: 'text-emerald-100',
    chapters: [
      {
        id: 'speed-boot',
        titleKo: '1장. 부팅과 반응 속도를 늦추는 주범 잡기',
        titleEn: 'Ch 1. Stop Slow Boot & Background Lag',
        items: [
          {
            titleKo: '부팅 시 자동 실행되는 무거운 시작 앱 끄기',
            titleEn: 'Disable Heavy Startup Programs',
            descKo: '작업 관리자(Ctrl+Shift+Esc) → [시작 앱] 탭에서 "시작 시 영향"이 "높음"인 메신저·업데이터·게임 런처를 [사용 안 함]으로 바꾸세요.',
            descEn: 'Open Task Manager > Startup apps and disable high-impact launchers you rarely use right after boot.',
          },
          {
            titleKo: '윈도우 "저장소 센스"로 자동 청소 예약하기',
            titleEn: 'Turn On Windows Storage Sense',
            descKo: '[설정 > 시스템 > 저장소 > 저장소 센스]를 켜두면 휴지통과 임시 파일, 오래된 다운로드 폴더를 윈도우가 알아서 주기적으로 비워줍니다.',
            descEn: 'Enable Storage Sense in Windows Settings to automatically clean temp files and Recycle Bin.',
          },
          {
            titleKo: '전원 관리 옵션 확인 (노트북/데스크톱)',
            titleEn: 'Check Power Mode for Performance',
            descKo: '작업 시 버벅임이 심하다면 [설정 > 시스템 > 전원]에서 전원 모드를 "균형" 또는 "최고 성능"으로 변경하세요. 절전 모드에서는 CPU 속도가 제한됩니다.',
            descEn: 'Switch from Power Saver to Balanced or Best Performance when doing heavy work.',
          },
        ],
      },
      {
        id: 'speed-storage',
        titleKo: '2장. C드라이브 용량 확보 & SSD 관리 팁',
        titleEn: 'Ch 2. Reclaim Storage & SSD Health',
        items: [
          {
            titleKo: '%temp% 폴더 비우기로 몇 GB 바로 확보하기',
            titleEn: 'Clear %temp% Safely',
            descKo: 'Win+R 실행창에 "%temp%"를 입력해 열린 폴더 안의 파일을 전체 선택 후 삭제하세요. 사용 중인 파일만 [건너뛰기]하면 안전하게 용량이 확보됩니다.',
            descEn: 'Open %temp% via Win+R, delete everything inside, and skip any files currently in use.',
          },
          {
            titleKo: 'SSD 여유 공간은 항상 15~20% 이상 남기기',
            titleEn: 'Keep 15–20% Free Space on SSD',
            descKo: 'SSD가 90% 이상 꽉 차면 읽기/쓰기 캐시 공간이 부족해 컴퓨터 전체가 급격히 느려집니다. 대용량 영상·사진은 외장하드나 클라우드로 옮기세요.',
            descEn: 'SSDs degrade in speed when nearly full. Keep at least 15–20% free.',
          },
          {
            titleKo: '절전 모드 안 쓰면 최대 절전(hiberfil.sys) 끄기',
            titleEn: 'Disable Hibernation on Desktops to Save 8–16 GB',
            descKo: '데스크톱에서 최대 절전 모드를 쓰지 않는다면 관리자 명령 프롬프트에서 "powercfg -h off"를 입력해 RAM 크기만큼의 숨은 용량을 회수할 수 있습니다.',
            descEn: 'On desktops, run "powercfg -h off" in an admin terminal to reclaim gigabytes used by hiberfil.sys.',
          },
        ],
      },
    ],
  },
  {
    id: 'pc-security-safety',
    category: 'security',
    icon: '🛡️',
    badgeKo: '보안 · 예방',
    badgeEn: 'SECURITY TIPS',
    titleKo: '피싱 · 악성코드 · 랜섬웨어 방어 팁',
    titleEn: 'Phishing & Malware Defense Handbook',
    subtitleKo: '위장 실행파일 구별법, 2단계 인증, 안전 백업 원칙 등 내 PC와 계정을 지키는 습관',
    subtitleEn: 'Spot disguised malware, secure accounts with 2FA, and protect important files',
    coverGradient: 'from-rose-600 via-pink-600 to-rose-800',
    spineColor: 'bg-rose-950',
    accentText: 'text-rose-100',
    chapters: [
      {
        id: 'sec-files',
        titleKo: '1장. 악성 파일과 사기 링크 구별하는 법',
        titleEn: 'Ch 1. Spotting Fake Files & Phishing Links',
        items: [
          {
            titleKo: '탐색기에서 "파일 확장명" 반드시 켜두기',
            titleEn: 'Always Show File Extensions',
            descKo: '기본 설정에서는 확장자가 숨겨져 있어 "견적서.pdf.exe"가 "견적서.pdf"처럼 보입니다. 탐색기 [보기 > 표시 > 파일 확장명]을 꼭 체크하세요.',
            descEn: 'Enable File name extensions in Explorer so disguised executables like "doc.pdf.exe" are immediately obvious.',
          },
          {
            titleKo: '이메일/메신저 링크는 도메인 끝부분을 먼저 확인',
            titleEn: 'Inspect the Real Domain Before Clicking',
            descKo: '"naver-login-check.com"처럼 익숙한 단어가 앞쪽에 붙은 가짜 주소가 많습니다. 슬래시(/) 바로 앞의 진짜 도메인이 공식 사이트인지 확인하세요.',
            descEn: 'Check the domain right before the first "/" — attackers put brand names in subdomains like "login.brand.fake.com".',
          },
          {
            titleKo: '프로그램은 공식 홈페이지나 스토어에서만 받기',
            titleEn: 'Download Only from Official Sources',
            descKo: '블로그 첨부파일이나 검색 상단 광고 링크 대신, 공식 개발사 홈페이지 또는 Microsoft Store를 이용해야 애드웨어·랜섬웨어 감염을 막을 수 있습니다.',
            descEn: 'Avoid random blog attachments or ad links; always download from official vendor domains or Microsoft Store.',
          },
        ],
      },
      {
        id: 'sec-backup',
        titleKo: '2장. 계정과 소중한 파일을 지키는 3가지 원칙',
        titleEn: 'Ch 2. Account & Backup Essentials',
        items: [
          {
            titleKo: '사이트마다 다른 비밀번호 + 2단계 인증(OTP)',
            titleEn: 'Unique Passwords + 2FA Everywhere',
            descKo: '한 사이트가 뚫려도 다른 계정이 털리지 않도록 사이트별로 비밀번호를 다르게 쓰고, 구글/네이버/카카오 등은 반드시 2단계 인증을 켜두세요.',
            descEn: 'Never reuse passwords across sites, and enable app-based 2FA on email and financial accounts.',
          },
          {
            titleKo: '중요 문서는 3-2-1 백업 원칙으로 보관',
            titleEn: 'Follow the 3-2-1 Backup Rule',
            descKo: '원본 외에 클라우드(Google Drive/OneDrive)와 외장하드 등 서로 다른 매체 2곳 이상에 백업해 두면 랜섬웨어나 SSD 고장에도 안전합니다.',
            descEn: 'Keep 3 copies across 2 media types with at least 1 offsite/cloud copy.',
          },
        ],
      },
    ],
  },
  {
    id: 'browser-life-tips',
    category: 'browser',
    icon: '🌐',
    badgeKo: '웹 활용 팁',
    badgeEn: 'WEB TIPS',
    titleKo: '웹 서핑이 10배 편해지는 브라우저 팁',
    titleEn: 'Smarter Web Browsing Tips',
    subtitleKo: '탭 폭주 정리법, 메모리 절약, 광고·권한 차단, 웹페이지 깔끔 인쇄/PDF 저장 팁',
    subtitleEn: 'Tame tab overload, save RAM, block annoying permissions, and print clean PDFs',
    coverGradient: 'from-cyan-600 via-sky-600 to-blue-800',
    spineColor: 'bg-sky-950',
    accentText: 'text-sky-100',
    chapters: [
      {
        id: 'web-tabs',
        titleKo: '1장. 탭 관리 & 브라우저 쾌적하게 쓰기',
        titleEn: 'Ch 1. Tab Management & Browser Speed',
        items: [
          {
            titleKo: '탭 그룹화 & 자주 쓰는 탭 고정하기',
            titleEn: 'Group & Pin Your Daily Tabs',
            descKo: '탭을 우클릭해 [고정]하면 작은 아이콘으로 줄어들어 실수로 닫히지 않고, [새 그룹에 탭 추가]로 업무/쇼핑 탭을 색깔별로 묶을 수 있습니다.',
            descEn: 'Right-click tabs to Pin daily apps or Group tabs by topic with custom colors.',
          },
          {
            titleKo: '메모리 절약 모드 켜기 (크롬 · 엣지)',
            titleEn: 'Enable Browser Memory Saver',
            descKo: '브라우저 [설정 > 성능 > 메모리 절약]을 켜두면 오래 보지 않은 탭의 RAM을 자동으로 비워줘 노트북 배터리와 속도가 크게 개선됩니다.',
            descEn: 'Turn on Memory Saver in Chrome/Edge settings so inactive tabs free up RAM automatically.',
          },
          {
            titleKo: '마우스 가운데 버튼(휠 클릭) 200% 활용법',
            titleEn: 'Middle-Click Everything',
            descKo: '링크를 휠 클릭하면 현재 화면을 벗어나지 않고 뒤쪽 새 탭으로 열리며, 위쪽 탭을 휠 클릭하면 작은 X 버튼을 조준할 필요 없이 바로 닫힙니다.',
            descEn: 'Middle-click links to open in background tabs, and middle-click any tab to close it fast.',
          },
        ],
      },
      {
        id: 'web-privacy',
        titleKo: '2장. 귀찮은 팝업과 추적 줄이는 팁',
        titleEn: 'Ch 2. Reduce Popups & Noise',
        items: [
          {
            titleKo: '웹사이트 알림 요청 팝업 원천 차단하기',
            titleEn: 'Block Annoying Notification Prompts',
            descKo: '[설정 > 개인정보 보호 및 보안 > 사이트 설정 > 알림]에서 "사이트에서 알림 전송을 요청할 수 있음"을 끄면 귀찮은 알림 허용 팝업이 사라집니다.',
            descEn: 'Disable notification prompts globally in Site Settings to stop constant permission popups.',
          },
          {
            titleKo: '웹페이지를 깔끔한 PDF 문서로 저장하기',
            titleEn: 'Save Clean Webpages as PDF',
            descKo: '영수증이나 기사를 보관할 때 Ctrl+P(인쇄) → 대상을 "PDF로 저장"으로 선택하고 [머리글 및 바닥글] 체크를 해제하면 깔끔한 PDF가 됩니다.',
            descEn: 'Press Ctrl+P, choose Save as PDF, and uncheck Headers and footers for clean archiving.',
          },
        ],
      },
    ],
  },
  {
    id: 'file-work-tips',
    category: 'files',
    icon: '📁',
    badgeKo: '파일 · 문서',
    badgeEn: 'FILE TIPS',
    titleKo: '파일 정리 · 용량 · 문서 작업 실무 팁',
    titleEn: 'File Organization & Document Tips',
    subtitleKo: '찾기 쉬운 파일명 규칙, 이미지/PDF 용량 줄이기, 서식 깨짐 방지 등 실무 노하우',
    subtitleEn: 'Smart file naming, lossless image/PDF shrinking, and clean document formatting',
    coverGradient: 'from-violet-600 via-purple-700 to-indigo-900',
    spineColor: 'bg-purple-950',
    accentText: 'text-violet-100',
    chapters: [
      {
        id: 'file-org',
        titleKo: '1장. 1초 만에 파일 찾는 폴더·이름 규칙',
        titleEn: 'Ch 1. File Naming That Always Sorts Cleanly',
        items: [
          {
            titleKo: '파일명 맨 앞에 YYYYMMDD 날짜 붙이기',
            titleEn: 'Start Filenames with YYYYMMDD',
            descKo: '"20261210_회의록_최종"처럼 연-월-일 8자리로 시작하면 이름순 정렬만 눌러도 시간 순서대로 완벽하게 정렬됩니다.',
            descEn: 'Prefixing files with YYYYMMDD keeps them chronologically sorted in any folder.',
          },
          {
            titleKo: '"최종", "진짜최종" 대신 v1, v2 버전 번호 쓰기',
            titleEn: 'Use v1, v2 Instead of "final_final"',
            descKo: '수정본이 생길 때마다 v1.0, v1.1, v2.0처럼 번호를 올리면 어떤 파일이 가장 최신인지 헷갈릴 일이 없습니다.',
            descEn: 'Increment version numbers (v1.0, v1.1) so you never lose track of the latest draft.',
          },
        ],
      },
      {
        id: 'file-media',
        titleKo: '2장. 이미지 · PDF · 텍스트 다룰 때 꿀팁',
        titleEn: 'Ch 2. Working with Images, PDFs & Text',
        items: [
          {
            titleKo: '사진은 JPG/WEBP, 로고·배경투명 이미지는 PNG',
            titleEn: 'Choose the Right Image Format',
            descKo: '풍경·인물 사진은 WEBP나 JPG로 저장해야 용량이 1/5로 줄고, 글자·아이콘·투명 배경이 필요할 때만 PNG를 쓰는 것이 정석입니다.',
            descEn: 'Use JPG or WEBP for photos (much smaller size) and PNG only when transparency or crisp graphics are needed.',
          },
          {
            titleKo: '인터넷에서 복사한 글자는 서식 없이 붙여넣기',
            titleEn: 'Always Paste Plain Text into Docs',
            descKo: '웹사이트 글을 복사해 워드나 메일에 붙일 때 Ctrl+Shift+V를 누르면 이상한 회색 배경이나 글꼴 크기가 따라오지 않습니다.',
            descEn: 'Use Ctrl+Shift+V to paste without bringing over messy web fonts and background colors.',
          },
        ],
      },
    ],
  },
  {
    id: 'windows-shortcuts-all',
    category: 'shortcuts',
    icon: '⌨️',
    badgeKo: '단축키 통합',
    badgeEn: 'ALL SHORTCUTS',
    titleKo: '윈도우 · 실무 단축키 총정리 북',
    titleEn: 'Complete Windows & Work Shortcuts',
    subtitleKo: '흩어져 있던 윈도우, 탐색기, 브라우저, 오피스 핵심 단축키를 한 권에 모았습니다',
    subtitleEn: 'All essential Windows, File Explorer, Browser, and Office shortcuts in one place',
    coverGradient: 'from-blue-600 via-indigo-600 to-slate-900',
    spineColor: 'bg-slate-950',
    accentText: 'text-blue-100',
    chapters: [
      {
        id: 'sc-windows',
        titleKo: '1장. 윈도우 시스템 & 화면 제어',
        titleEn: 'Ch 1. Windows System & Display',
        items: [
          {
            keys: ['Win', 'Shift', 'S'],
            titleKo: '영역 선택 화면 캡처',
            titleEn: 'Snipping Tool Region Capture',
            descKo: '원하는 부분만 드래그해 즉시 클립보드로 캡처합니다.',
            descEn: 'Capture any region straight to your clipboard.',
          },
          {
            keys: ['Win', 'V'],
            titleKo: '클립보드 기록 열기',
            titleEn: 'Clipboard History',
            descKo: '이전에 복사했던 텍스트·이미지를 골라 다시 붙여넣습니다.',
            descEn: 'Pick from your recent copied text and image history.',
          },
          {
            keys: ['Win', '.'],
            titleKo: '이모지 · 특수문자 입력창',
            titleEn: 'Emoji & Symbol Picker',
            descKo: '어디서든 이모지와 특수기호를 바로 입력합니다.',
            descEn: 'Insert emojis and symbols anywhere.',
          },
          {
            keys: ['Win', '← / →'],
            titleKo: '창 좌우 반반 분할 (스냅)',
            titleEn: 'Snap Window Left / Right',
            descKo: '두 창을 화면 양쪽에 정확히 50:50으로 배치합니다.',
            descEn: 'Tile two windows side-by-side cleanly.',
          },
          {
            keys: ['Win', 'D'],
            titleKo: '바탕화면 보기 / 복구',
            titleEn: 'Show / Restore Desktop',
            descKo: '모든 창을 한 번에 내리거나 다시 띄웁니다.',
            descEn: 'Minimize or restore all open windows.',
          },
          {
            keys: ['Win', 'L'],
            titleKo: 'PC 즉시 잠금',
            titleEn: 'Lock PC Immediately',
            descKo: '자리를 비울 때 0.1초 만에 잠금 화면으로 전환합니다.',
            descEn: 'Lock your screen instantly.',
          },
          {
            keys: ['Win', 'E'],
            titleKo: '파일 탐색기 열기',
            titleEn: 'Open File Explorer',
            descKo: '새 파일 탐색기 창을 즉시 엽니다.',
            descEn: 'Open a new File Explorer window.',
          },
          {
            keys: ['Ctrl', 'Shift', 'Esc'],
            titleKo: '작업 관리자 바로 열기',
            titleEn: 'Open Task Manager',
            descKo: '응답 없는 앱을 즉시 종료할 때 사용합니다.',
            descEn: 'Jump directly to Task Manager.',
          },
          {
            keys: ['Win', 'Ctrl', 'D'],
            titleKo: '가상 데스크톱 추가 (이동: Win+Ctrl+←/→)',
            titleEn: 'New Virtual Desktop',
            descKo: '업무용/개인용 바탕화면을 여러 개로 분리해 사용합니다.',
            descEn: 'Create separate desktop workspaces.',
          },
        ],
      },
      {
        id: 'sc-browser-office',
        titleKo: '2장. 브라우저 · 문서 · 엑셀 필수 단축키',
        titleEn: 'Ch 2. Browser, Docs & Excel Shortcuts',
        items: [
          {
            keys: ['Ctrl', 'Shift', 'T'],
            titleKo: '방금 닫은 브라우저 탭 복구',
            titleEn: 'Reopen Closed Tab',
            descKo: '실수로 닫은 탭이나 창을 그대로 되살립니다.',
            descEn: 'Restore the most recently closed tab.',
          },
          {
            keys: ['Ctrl', 'L'],
            titleKo: '브라우저 주소창 즉시 이동',
            titleEn: 'Focus Address Bar',
            descKo: '마우스 없이 바로 검색어나 URL을 입력합니다.',
            descEn: 'Jump straight to the URL bar.',
          },
          {
            keys: ['Ctrl', 'Shift', 'N'],
            titleKo: '시크릿 창 열기',
            titleEn: 'Open Incognito Window',
            descKo: '기록이 남지 않는 비공개 브라우저 창을 엽니다.',
            descEn: 'Open a private browsing window.',
          },
          {
            keys: ['Ctrl', 'Shift', 'V'],
            titleKo: '서식 없이 텍스트만 붙여넣기',
            titleEn: 'Paste Plain Text',
            descKo: '글꼴·배경색 서식을 제거하고 순수 글자만 붙입니다.',
            descEn: 'Paste text without formatting.',
          },
          {
            keys: ['Ctrl', 'F / H'],
            titleKo: '찾기 및 바꾸기',
            titleEn: 'Find & Replace',
            descKo: '문서나 웹페이지에서 단어를 찾고(F) 일괄 치환(H)합니다.',
            descEn: 'Find (F) or bulk-replace (H) text.',
          },
          {
            keys: ['Ctrl', 'E'],
            titleKo: '엑셀 빠른 채우기 (Flash Fill)',
            titleEn: 'Excel Flash Fill',
            descKo: '앞의 예시 패턴을 인식해 나머지 열을 자동 완성합니다.',
            descEn: 'Auto-fill columns based on examples.',
          },
          {
            keys: ['Alt', '='],
            titleKo: '엑셀 자동 합계 (SUM)',
            titleEn: 'Excel AutoSum',
            descKo: '숫자 열 아래에서 즉시 합계 수식을 입력합니다.',
            descEn: 'Insert SUM formula automatically.',
          },
        ],
      },
    ],
  },
];
