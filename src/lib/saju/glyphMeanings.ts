import type { GlyphMeaning } from '../../types'

// 명식표에서 글자 하나를 탭/클릭하면 보여줄 짧은 풀이. 전통적인 천간/지지
// 상징(오행, 계절, 동물 등)을 간단한 한 문장으로만 옮겼다. 점술적 확정이
// 아니라 "이런 식으로 읽는 전통이 있다" 정도의 참고용 문구다.
export const STEM_MEANINGS: Record<string, GlyphMeaning> = {
  甲: { hanja: '甲', reading: '갑', element: '목', summary: '갑목: 곧게 뻗는 큰 나무. 시작하고 밀어붙이는 힘.' },
  乙: { hanja: '乙', reading: '을', element: '목', summary: '을목: 풀과 넝쿨처럼 휘어지는 나무. 유연하게 적응하는 생존력.' },
  丙: { hanja: '丙', reading: '병', element: '화', summary: '병화: 하늘의 태양. 숨기지 못하는 밝음과 열정.' },
  丁: { hanja: '丁', reading: '정', element: '화', summary: '정화: 촛불과 등잔불. 은은하지만 꺼지지 않는 섬세함.' },
  戊: { hanja: '戊', reading: '무', element: '토', summary: '무토: 큰 산과 넓은 대지. 묵직하게 버티는 중심.' },
  己: { hanja: '己', reading: '기', element: '토', summary: '기토: 밭과 논의 흙. 품고 길러내는 포용력.' },
  庚: { hanja: '庚', reading: '경', element: '금', summary: '경금: 단단한 쇠. 원칙과 결단.' },
  辛: { hanja: '辛', reading: '신', element: '금', summary: '신금: 보석과 칼날. 날카롭고 정교하게 다듬는 감각.' },
  壬: { hanja: '壬', reading: '임', element: '수', summary: '임수: 바다와 큰 강. 거침없이 흐르는 스케일.' },
  癸: { hanja: '癸', reading: '계', element: '수', summary: '계수: 이슬과 빗물. 조용히 스며드는 섬세함.' },
}

export const BRANCH_MEANINGS: Record<string, GlyphMeaning> = {
  子: { hanja: '子', reading: '자', element: '수', summary: '자수: 한밤의 물. 숨어서 깊어지는 생각.' },
  丑: { hanja: '丑', reading: '축', element: '토', summary: '축토: 겨울 들판의 흙. 묵묵히 때를 기다리는 인내.' },
  寅: { hanja: '寅', reading: '인', element: '목', summary: '인목: 새벽 산의 기운. 앞서 나가는 추진력.' },
  卯: { hanja: '卯', reading: '묘', element: '목', summary: '묘목: 봄의 새싹. 빠르게 뻗어가는 생기.' },
  辰: { hanja: '辰', reading: '진', element: '토', summary: '진토: 봄의 습한 땅. 변화를 품은 저력.' },
  巳: { hanja: '巳', reading: '사', element: '화', summary: '사화: 숨은 불씨. 겉은 차분해도 속은 뜨거움.' },
  午: { hanja: '午', reading: '오', element: '화', summary: '오화: 한낮의 태양. 거침없이 드러나는 에너지.' },
  未: { hanja: '未', reading: '미', element: '토', summary: '미토: 늦여름의 땅. 마무리를 챙기는 섬세함.' },
  申: { hanja: '申', reading: '신', element: '금', summary: '신금: 가을 초입의 기운. 재바르고 영리한 처신.' },
  酉: { hanja: '酉', reading: '유', element: '금', summary: '유금: 다듬어진 보석. 꼼꼼하고 깔끔한 기준.' },
  戌: { hanja: '戌', reading: '술', element: '토', summary: '술토: 늦가을의 흙. 지키고 단속하는 책임감.' },
  亥: { hanja: '亥', reading: '해', element: '수', summary: '해수: 깊은 바다. 속에 큰 포부를 품은 여유.' },
}

export function glyphMeaning(hanja: string): GlyphMeaning | null {
  return STEM_MEANINGS[hanja] ?? BRANCH_MEANINGS[hanja] ?? null
}
