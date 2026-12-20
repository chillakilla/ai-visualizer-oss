# Privacy and permissions / 개인정보 및 권한

This document describes the extension code, not the privacy practices of the AI service, browser, or distribution platform.

- The content script runs only on `https://chatgpt.com/*`. It examines page structure, control labels, and response elements locally to infer activity. It may temporarily read page text for state detection. It does not intentionally collect conversation text, prompt text, credentials, cookies, or account details into extension storage or send them to an external server.
- Extension runtime messages and session storage retain only state, previous state, provider, timestamp, and browser tab ID as applicable. State metadata can reveal usage timing; it is not conversation content. State entries are removed when tabs close.
- The `storage` permission is used for local visualizer settings and temporary runtime state. Existing synchronized settings can be migrated once to local storage; the sync copy is then removed.
- Normal diagnostics in the browser console consist of state transitions and runtime metadata. Optional page-origin diagnostic logging is off by default, and when enabled retains up to 100 entries containing time, state and reason. The page-origin session storage is accessible to the website; do not put private data there. Disable and clear diagnostic keys as described in [tests/README.md](tests/README.md).
- The extension code does not include analytics, tracking, external API calls or an external backend. The website and browser may make their own network requests independently.

---

이 안내는 확장프로그램 코드에 관한 것이며 AI 서비스, 브라우저, 배포 플랫폼의 개인정보 처리까지 설명하는 것은 아닙니다.

- 콘텐츠 스크립트는 `https://chatgpt.com/*`에서만 실행됩니다. 웹페이지의 구조, 버튼 문구, 응답 요소를 로컬에서 살펴 활동 상태를 감지합니다. 감지를 위해 페이지 텍스트를 일시적으로 읽을 수 있으나, 대화 내용, 프롬프트, 인증정보, 쿠키, 계정 정보를 확장 저장소에 수집하거나 외부 서버에 전송하도록 설계하지 않았습니다.
- 확장프로그램 내부 메시지와 세션 저장소에는 상태, 이전 상태, 서비스 종류, 시간, 브라우저 탭 ID 등 필요한 상태 정보만 저장합니다. 사용 시점에 관한 정보일 수 있으나 대화 내용은 아닙니다. 탭이 닫히면 해당 상태 항목을 제거합니다.
- `storage` 권한은 로컬 표시 설정 및 일시적 상태 관리에 사용합니다. 기존 동기화 설정은 한 번 로컬 저장소로 이전한 후 동기화 사본을 제거할 수 있습니다.
- 브라우저 콘솔에는 상태 변경 및 런타임 메타데이터가 표시됩니다. 페이지 세션 저장소의 선택적 진단 로그는 기본적으로 꺼져 있으며, 활성화 시 시간·상태·사유만 최대 100개 기록합니다. 웹페이지에서 접근 가능한 저장소이므로 개인적인 정보를 넣지 마세요. 로그 비활성화 및 삭제 방법은 [테스트 안내](tests/README.md)를 참고하세요.
- 확장프로그램 자체에 분석 도구, 추적 기능, 외부 API 호출이나 외부 백엔드가 없습니다. 웹사이트와 브라우저 자체의 네트워크 통신은 별개입니다.
