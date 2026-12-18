export type QuizSubject = 'math' | 'korean' | 'english' | 'social' | 'science';
export type GradeBand = '1-2' | '3-4' | '5-6';

export interface QuizQuestion {
  id: string;
  subject: QuizSubject;
  grade: GradeBand;
  question: string;
  choices?: string[]; // Multiple choice options (if present)
  answer: string;
  explanation: string;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeNumericChoices(answerNum: number): string[] {
  const set = new Set<number>([answerNum]);
  const offsets = [-10, -5, -3, -2, -1, 1, 2, 3, 5, 10];
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const delta = offsets[randInt(0, offsets.length - 1)];
    const cand = answerNum + delta;
    if (cand >= 0) set.add(cand);
  }
  return shuffle(Array.from(set).map(String));
}

export function generateMathQuestion(grade: GradeBand, idx: number): QuizQuestion {
  if (grade === '1-2') {
    const mode = randInt(0, 2);
    if (mode === 0) {
      const a = randInt(5, 45);
      const b = randInt(3, 45);
      const ans = a + b;
      return {
        id: `m-${idx}-${Date.now()}`,
        subject: 'math',
        grade,
        question: `${a} + ${b} = ?`,
        choices: makeNumericChoices(ans),
        answer: String(ans),
        explanation: `${a}에 ${b}를 더하면 ${ans}입니다.`,
      };
    }
    if (mode === 1) {
      const b = randInt(3, 35);
      const ans = randInt(2, 40);
      const a = b + ans;
      return {
        id: `m-${idx}-${Date.now()}`,
        subject: 'math',
        grade,
        question: `${a} - ${b} = ?`,
        choices: makeNumericChoices(ans),
        answer: String(ans),
        explanation: `${a}에서 ${b}를 빼면 ${ans}입니다.`,
      };
    }
    const a = randInt(2, 9);
    const b = randInt(2, 9);
    const ans = a * b;
    return {
      id: `m-${idx}-${Date.now()}`,
      subject: 'math',
      grade,
      question: `${a} × ${b} = ?`,
      choices: makeNumericChoices(ans),
      answer: String(ans),
      explanation: `구구단 ${a}단: ${a} × ${b} = ${ans}입니다.`,
    };
  }

  if (grade === '3-4') {
    const mode = randInt(0, 3);
    if (mode === 0) {
      const a = randInt(120, 650);
      const b = randInt(110, 480);
      const ans = a + b;
      return {
        id: `m-${idx}-${Date.now()}`,
        subject: 'math',
        grade,
        question: `${a} + ${b} = ?`,
        choices: makeNumericChoices(ans),
        answer: String(ans),
        explanation: `세 자리 수 덧셈: ${a} + ${b} = ${ans}`,
      };
    }
    if (mode === 1) {
      const b = randInt(110, 450);
      const ans = randInt(100, 490);
      const a = b + ans;
      return {
        id: `m-${idx}-${Date.now()}`,
        subject: 'math',
        grade,
        question: `${a} - ${b} = ?`,
        choices: makeNumericChoices(ans),
        answer: String(ans),
        explanation: `세 자리 수 뺄셈: ${a} - ${b} = ${ans}`,
      };
    }
    if (mode === 2) {
      const a = randInt(12, 45);
      const b = randInt(3, 9);
      const ans = a * b;
      return {
        id: `m-${idx}-${Date.now()}`,
        subject: 'math',
        grade,
        question: `${a} × ${b} = ?`,
        choices: makeNumericChoices(ans),
        answer: String(ans),
        explanation: `${a} × ${b} = ${ans}`,
      };
    }
    const b = randInt(3, 9);
    const ans = randInt(6, 25);
    const a = b * ans;
    return {
      id: `m-${idx}-${Date.now()}`,
      subject: 'math',
      grade,
      question: `${a} ÷ ${b} = ?`,
      choices: makeNumericChoices(ans),
      answer: String(ans),
      explanation: `${b} × ${ans} = ${a}이므로 몫은 ${ans}입니다.`,
    };
  }

  // Grade 5-6
  const mode = randInt(0, 3);
  if (mode === 0) {
    // Mixed arithmetic
    const a = randInt(10, 40);
    const b = randInt(2, 9);
    const c = randInt(2, 9);
    const ans = a + b * c;
    return {
      id: `m-${idx}-${Date.now()}`,
      subject: 'math',
      grade,
      question: `${a} + ${b} × ${c} = ?`,
      choices: makeNumericChoices(ans),
      answer: String(ans),
      explanation: `곱셈을 먼저 계산합니다: ${b} × ${c} = ${b * c}, ${a} + ${b * c} = ${ans}`,
    };
  }
  if (mode === 1) {
    // GCD
    const g = randInt(2, 9);
    const a = g * randInt(2, 5);
    const b = g * randInt(2, 5);
    const ans = gcd(a, b);
    return {
      id: `m-${idx}-${Date.now()}`,
      subject: 'math',
      grade,
      question: `${a}와(과) ${b}의 최대공약수는?`,
      choices: makeNumericChoices(ans),
      answer: String(ans),
      explanation: `${a}와 ${b}를 공통으로 나눌 수 있는 가장 큰 수는 ${ans}입니다.`,
    };
  }
  if (mode === 2) {
    // Decimal addition
    const a = randInt(12, 65) / 10;
    const b = randInt(11, 54) / 10;
    const ans = Number((a + b).toFixed(1));
    const wrong = [
      Number((ans + 0.1).toFixed(1)),
      Number((ans + 1.0).toFixed(1)),
      Number(Math.max(0.2, ans - 0.2).toFixed(1)),
    ];
    return {
      id: `m-${idx}-${Date.now()}`,
      subject: 'math',
      grade,
      question: `${a.toFixed(1)} + ${b.toFixed(1)} = ?`,
      choices: shuffle(Array.from(new Set([ans, ...wrong])).map((n) => n.toFixed(1))),
      answer: ans.toFixed(1),
      explanation: `소수점 자리를 맞추어 더하면 ${ans.toFixed(1)}입니다.`,
    };
  }
  // Parentheses mixed
  const a = randInt(4, 15);
  const b = randInt(2, 9);
  const c = randInt(2, 6);
  const ans = (a + b) * c;
  return {
    id: `m-${idx}-${Date.now()}`,
    subject: 'math',
    grade,
    question: `(${a} + ${b}) × ${c} = ?`,
    choices: makeNumericChoices(ans),
    answer: String(ans),
    explanation: `괄호 안을 먼저 계산합니다: ${a + b} × ${c} = ${ans}`,
  };
}

export const STATIC_QUESTION_BANK: Omit<QuizQuestion, 'id'>[] = [
  // ── 국어 (Korean) ──
  {
    subject: 'korean',
    grade: '1-2',
    question: '다음 중 맞춤법이 올바른 문장은 어느 것인가요?',
    choices: ['감기가 다 나았어요.', '감기가 다 낳았어요.', '감기가 다 낫어요.', '감기가 다 낮았어요.'],
    answer: '감기가 다 나았어요.',
    explanation: '병이나 상처가 고쳐지다는 "낫다"를 쓰며, 활용하면 "나았어요"가 됩니다. ("낳다"는 아기/알을 낳을 때 씁니다.)',
  },
  {
    subject: 'korean',
    grade: '1-2',
    question: '다음 중 띄어쓰기가 올바른 것은?',
    choices: ['나도 할 수 있어', '나도 할수 있어', '나도할 수 있어', '나도 할 수있어'],
    answer: '나도 할 수 있어',
    explanation: '"수"는 의존 명사이므로 앞말과 띄어 쓰고, 뒤의 "있어"와도 띄어 씁니다.',
  },
  {
    subject: 'korean',
    grade: '1-2',
    question: '"눈에 넣어도 아프지 않다"는 무슨 뜻일까요?',
    choices: ['매우 귀엽고 사랑스럽다', '눈이 매우 아프다', '안경을 써야 한다', '무서워서 피하고 싶다'],
    answer: '매우 귀엽고 사랑스럽다',
    explanation: '자식이나 손주 등이 너무 귀엽고 사랑스러울 때 쓰는 관용 표현입니다.',
  },
  {
    subject: 'korean',
    grade: '3-4',
    question: '속담 "가는 말이 고와야 오는 말이 곱다"의 뜻으로 알맞은 것은?',
    choices: [
      '내가 남에게 좋은 말을 해야 남도 나에게 좋은 말을 한다',
      '말은 천천히 해야 알아듣기 쉽다',
      '멀리 갈수록 조용히 말해야 한다',
      '글씨를 예쁘게 써야 칭찬을 받는다',
    ],
    answer: '내가 남에게 좋은 말을 해야 남도 나에게 좋은 말을 한다',
    explanation: '상대방에게 좋게 대하면 상대방도 나에게 좋게 대한다는 뜻입니다.',
  },
  {
    subject: 'korean',
    grade: '3-4',
    question: '다음 중 맞춤법이 바르게 쓰인 단어는?',
    choices: ['오랜만에', '오랫만에', '오랜만애', '오랫만애'],
    answer: '오랜만에',
    explanation: '"오래간만에"의 준말은 "오랜만에"입니다. ("오랫동안"과 헷갈리지 마세요.)',
  },
  {
    subject: 'korean',
    grade: '3-4',
    question: '"금상첨화(錦上添花)"의 뜻으로 알맞은 것은?',
    choices: [
      '좋은 일에 또 좋은 일이 더해짐',
      '어려운 일을 혼자 해결함',
      '시작은 거창하나 끝이 흐지부지됨',
      '남의 잘못을 대신 사과함',
    ],
    answer: '좋은 일에 또 좋은 일이 더해짐',
    explanation: '비단 위에 꽃을 더한다는 뜻으로, 좋은 일 위에 더욱 좋은 일이 겹침을 이릅니다.',
  },
  {
    subject: 'korean',
    grade: '5-6',
    question: '다음 중 "역지사지(易地思之)"의 뜻은 무엇인가요?',
    choices: [
      '처지를 바꾸어 상대방의 입장에서 생각해 봄',
      '한 번 한 약속은 끝까지 지킴',
      '작은 일에도 최선을 다함',
      '서로 힘을 합쳐 어려움을 이겨냄',
    ],
    answer: '처지를 바꾸어 상대방의 입장에서 생각해 봄',
    explanation: '입장을 바꾸어 생각해 보며 상대를 이해하는 태도를 뜻하는 사자성어입니다.',
  },
  {
    subject: 'korean',
    grade: '5-6',
    question: '다음 문장에서 어법상 올바른 표현은?',
    choices: [
      '내일 비가 올 것 같다.',
      '내일 비가 올것 같다.',
      '내일 비가 올 꺼 같다.',
      '내일 비가 올 거같다.',
    ],
    answer: '내일 비가 올 것 같다.',
    explanation: '"것"은 의존 명사이므로 앞뒤를 띄어 "올 것 같다"로 적어야 바릅니다.',
  },

  // ── 영어 (English) ──
  {
    subject: 'english',
    grade: '1-2',
    question: '영어 단어 "apple"의 뜻은 무엇인가요?',
    choices: ['사과', '바나나', '포도', '딸기'],
    answer: '사과',
    explanation: 'apple은 사과, banana는 바나나, grape는 포도, strawberry는 딸기입니다.',
  },
  {
    subject: 'english',
    grade: '1-2',
    question: '빈칸에 알맞은 말은? "_____ are you?" (잘 지내니?)',
    choices: ['How', 'What', 'Where', 'Who'],
    answer: 'How',
    explanation: '"How are you?"는 안부를 묻는 대표적인 인사 표현입니다.',
  },
  {
    subject: 'english',
    grade: '1-2',
    question: '숫자 7을 영어로 바르게 쓴 것은?',
    choices: ['seven', 'six', 'eight', 'nine'],
    answer: 'seven',
    explanation: '6=six, 7=seven, 8=eight, 9=nine입니다.',
  },
  {
    subject: 'english',
    grade: '3-4',
    question: '빈칸에 알맞은 be동사는? "She _____ a student."',
    choices: ['is', 'am', 'are', 'be'],
    answer: 'is',
    explanation: '주어가 3인칭 단수(She)일 때 현재형 be동사는 is를 씁니다.',
  },
  {
    subject: 'english',
    grade: '3-4',
    question: '다음 중 "수요일"을 뜻하는 영어 단어는?',
    choices: ['Wednesday', 'Tuesday', 'Thursday', 'Friday'],
    answer: 'Wednesday',
    explanation: '월(Monday)-화(Tuesday)-수(Wednesday)-목(Thursday)-금(Friday) 순서입니다.',
  },
  {
    subject: 'english',
    grade: '3-4',
    question: '"library"는 어떤 장소를 뜻하나요?',
    choices: ['도서관', '병원', '우체국', '박물관'],
    answer: '도서관',
    explanation: 'library(도서관), hospital(병원), post office(우체국), museum(박물관).',
  },
  {
    subject: 'english',
    grade: '5-6',
    question: '빈칸에 알맞은 말은? "I _____ to school yesterday."',
    choices: ['went', 'go', 'goes', 'going'],
    answer: 'went',
    explanation: 'yesterday(어제)가 있으므로 과거형 went(go의 과거)를 사용합니다.',
  },
  {
    subject: 'english',
    grade: '5-6',
    question: '형용사 "fast"의 비교급(더 빠른)으로 올바른 것은?',
    choices: ['faster', 'fastest', 'more fast', 'fastly'],
    answer: 'faster',
    explanation: '짧은 형용사의 비교급은 뒤에 -er을 붙여 faster로 만듭니다.',
  },

  // ── 사회 (Social Studies) ──
  {
    subject: 'social',
    grade: '1-2',
    question: '우리나라의 수도는 어디인가요?',
    choices: ['서울', '부산', '인천', '대전'],
    answer: '서울',
    explanation: '대한민국의 수도는 서울특별시입니다.',
  },
  {
    subject: 'social',
    grade: '1-2',
    question: '우리 동네에서 불이 났을 때 출동해 도와주시는 곳은?',
    choices: ['소방서', '우체국', '도서관', '주민센터'],
    answer: '소방서',
    explanation: '화재 진압과 응급 구조(119)는 소방서에서 담당합니다.',
  },
  {
    subject: 'social',
    grade: '3-4',
    question: '지도에서 위쪽이 북쪽일 때, 오른쪽은 어느 방위인가요?',
    choices: ['동쪽', '서쪽', '남쪽', '북쪽'],
    answer: '동쪽',
    explanation: '기본 방위는 위(북), 아래(남), 오른쪽(동), 왼쪽(서)입니다.',
  },
  {
    subject: 'social',
    grade: '3-4',
    question: '우리나라의 전통 가옥을 무엇이라고 부르나요?',
    choices: ['한옥', '초가집', '아파트', '이글루'],
    answer: '한옥',
    explanation: '온돌과 마루가 조화를 이룬 우리나라 전통 집을 한옥이라고 합니다.',
  },
  {
    subject: 'social',
    grade: '5-6',
    question: '고구려 · 백제 · 신라 삼국을 처음으로 통일한 나라는?',
    choices: ['신라', '고구려', '백제', '고려'],
    answer: '신라',
    explanation: '신라는 676년 나당전쟁 승리로 삼국통일을 완성했습니다.',
  },
  {
    subject: 'social',
    grade: '5-6',
    question: '대한민국에서 법률을 만드는 국가 기관은 어디인가요?',
    choices: ['국회', '법원', '행정부', '헌법재판소'],
    answer: '국회',
    explanation: '국회(입법부)는 법을 만들고, 정부(행정부)는 집행하며, 법원(사법부)은 재판합니다.',
  },

  // ── 과학 (Science) ──
  {
    subject: 'science',
    grade: '1-2',
    question: '자석에서 같은 극(N극과 N극)끼리 가까이 대면 어떻게 되나요?',
    choices: ['서로 밀어낸다', '서로 끌어당긴다', '아무 변화가 없다', '소리가 난다'],
    answer: '서로 밀어낸다',
    explanation: '자석은 같은 극끼리는 밀어내고, 다른 극(N극과 S극)끼리는 끌어당깁니다.',
  },
  {
    subject: 'science',
    grade: '1-2',
    question: '다음 중 식물이 자라는 데 꼭 필요하지 않은 것은?',
    choices: ['플라스틱', '물', '햇빛', '공기'],
    answer: '플라스틱',
    explanation: '식물은 물, 햇빛, 공기, 알맞은 온도가 있어야 잘 자랍니다.',
  },
  {
    subject: 'science',
    grade: '3-4',
    question: '물이 0℃ 이하로 차가워지면 어떤 상태로 변하나요?',
    choices: ['얼음(고체)', '수증기(기체)', '김', '구름'],
    answer: '얼음(고체)',
    explanation: '액체인 물이 0℃에서 얼면 고체인 얼음으로 상태가 변합니다.',
  },
  {
    subject: 'science',
    grade: '3-4',
    question: '식물에서 물과 양분이 이동하는 통로 역할을 하는 부분은?',
    choices: ['줄기', '꽃잎', '열매', '씨앗'],
    answer: '줄기',
    explanation: '뿌리에서 흡수한 물은 줄기를 통해 잎과 꽃으로 이동합니다.',
  },
  {
    subject: 'science',
    grade: '5-6',
    question: '태양계에서 고리가 가장 뚜렷하게 보이는 행성은 무엇인가요?',
    choices: ['토성', '수성', '화성', '금성'],
    answer: '토성',
    explanation: '토성은 얼음과 암석 조각으로 이루어진 크고 아름다운 고리를 가지고 있습니다.',
  },
  {
    subject: 'science',
    grade: '5-6',
    question: '식물의 잎이 햇빛을 받아 스스로 양분(녹말)을 만드는 작용은?',
    choices: ['광합성', '증산 작용', '호흡 작용', '발아'],
    answer: '광합성',
    explanation: '식물은 엽록체에서 빛 에너지를 이용해 물과 이산화탄소로 양분을 만드는 광합성을 합니다.',
  },
];

export function generateQuizSet(
  subject: QuizSubject,
  grade: GradeBand,
  count: number
): QuizQuestion[] {
  if (subject === 'math') {
    const list: QuizQuestion[] = [];
    const seen = new Set<string>();
    let guard = 0;
    while (list.length < count && guard < count * 10) {
      guard++;
      const q = generateMathQuestion(grade, list.length + 1);
      if (!seen.has(q.question)) {
        seen.add(q.question);
        list.push(q);
      }
    }
    return list;
  }

  const exactPool = STATIC_QUESTION_BANK.filter(
    (q) => q.subject === subject && q.grade === grade
  );
  const fallbackPool = STATIC_QUESTION_BANK.filter(
    (q) => q.subject === subject && q.grade !== grade
  );
  const combined = [...shuffle(exactPool), ...shuffle(fallbackPool)].slice(0, count);

  return combined.map((item, i) => ({
    ...item,
    id: `${subject}-${i}-${Date.now()}`,
    choices: item.choices ? shuffle(item.choices) : undefined,
  }));
}
