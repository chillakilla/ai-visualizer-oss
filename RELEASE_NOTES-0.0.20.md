# AI Visualizer for ChatGPT — 0.0.20

## 한국어

- ChatGPT Work에서 답변이 끝난 뒤에도 ‘답변 중’ 표시가 오래 유지되는 문제를 개선했습니다.
- 현재 답변의 복사·응답 평가·공유 버튼을 완료 신호로 인식하도록 감지를 보완했습니다.
- 이미지 생성 화면이 표시되는 동안 기존 ‘답변 중’ 상태를 사용하도록 개선했습니다.
- 이미지 미리보기가 먼저 나타나더라도 생성이 진행 중이면 완료로 전환되지 않도록 했습니다.
- 검색·도구 실행과 답변 출력 중의 조기 완료를 방지하는 기존 감지 조건을 유지했습니다.

## English

- Improved delayed completion detection in ChatGPT Work, where the Answering indicator could remain active after a response had finished.
- Added detection of the current response’s Copy, Rate response, and Share controls as completion signals.
- Image generation now uses the existing Answering state while the loading interface is visible.
- An early image preview no longer triggers completion while image loading is still active.
- Preserved existing guards against premature completion during searches, tool execution, and response streaming.

## Validation / 검증

- 22 Chromium scenarios using synthetic Work, standard ChatGPT, and logged-out DOM fixtures passed.
- TypeScript checking and extension build passed; the release ZIP’s 12 packaged files were checked against their source bytes.
- The user reported successful live tests of response streaming, search/tool work, and image generation in ChatGPT.
- Detection depends on ChatGPT’s page structure. Other UI variants and additional languages have not been fully verified.
