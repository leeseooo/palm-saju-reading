# 손금 사주 리딩

손금과 사주 명리학의 리포트 무드를 결합한 React + Vite + Tailwind CSS 프로젝트입니다.

## 실행

```bash
npm install
npm run dev
```

## 구조

- `src/App.tsx`: 페이지 섹션 조합
- `src/components`: 카드, 업로드, 손금 라인 아트, 오행 표시 등 재사용 UI
- `src/data/readingData.ts`: 리포트 문구와 표시 데이터
- `src/index.css`: Tailwind 연결, 테마 컬러, 한지 배경 질감

## 무료 커스텀 손금 모델 준비

유료 이미지 분석 API 없이 커스텀 모델을 만들기 위해 업로드 화면에 라벨링 모드를 추가했습니다.

1. 손 이미지를 업로드합니다.
2. `손금 라벨링`을 누릅니다.
3. 감정선, 지능선, 생명선, 운명선을 선택하고 각 선마다 흐름을 따라 4점을 찍습니다.
4. 찍은 좌표는 즉시 이미지 오버레이에 반영됩니다.
5. `JSON 내보내기`로 학습 데이터 라벨을 저장합니다.

내보낸 JSON은 표시된 이미지 영역 기준의 퍼센트 좌표입니다. 여러 장을 모으면 이후 TensorFlow.js, PyTorch, ONNX Runtime Web 같은 무료 오픈소스 도구로 선 좌표 예측 모델을 학습시키고, 같은 좌표 계약으로 `ImagePalmOverlay`에 연결할 수 있습니다.

## 확인

```bash
npm run lint
npm run build
```
