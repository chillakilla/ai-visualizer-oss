# Privacy and permissions / 개인정보 및 권한

This document describes the extension code, not the privacy practices of the AI service, browser, or distribution platform.

- The content script runs only on `https://chatgpt.com/*`. It examines page structure, control labels, and response elements locally to infer activity. It may temporarily read page text for state detection, and observes when a ChatGPT composer form submits without extracting the form's input value. It does not intentionally collect conversation text, prompt text, credentials, cookies, or account details into extension storage or send them to an external server.
- Extension runtime messages and session storage retain only state, previous state, provider, timestamp, and browser tab ID as applicable. State metadata can reveal usage timing; it is not conversation content. State entries are removed when tabs close.
- The `storage` permission is used for local visualizer settings and temporary runtime state. Existing synchronized settings can be migrated once to local storage; the sync copy is then removed.
- Normal diagnostics in the browser console consist of state transitions and runtime metadata. Optional page-origin diagnostic logging is off by default, and when enabled retains up to 100 entries containing time, state and reason. The page-origin session storage is accessible to the website; do not put private data there. Disable and clear diagnostic keys as described in [tests/README.md](tests/README.md).
- The extension code does not include analytics, tracking, external API calls or an external backend. The website and browser may make their own network requests independently.

## Limited Use, retention and removal

AI Visualizer's handling of user data is limited to displaying response states, maintaining preferences, and optional local troubleshooting, consistent with the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/policies), including the Limited Use requirements. The extension does not sell user data, use it for advertising or profiling, or send it to the maintainer or an external backend. The maintainer does not receive or read user data through the extension. Browser-managed legacy settings synchronization and website-origin storage are described above.

Local visualizer preferences can be changed in the popup and are removed with the extension. Runtime state is temporary, and tab entries are removed on tab closure. Optional page-origin diagnostic keys can be cleared manually using the linked test instructions; extension removal alone should not be relied upon to clear website-origin storage. If reporting a problem, use synthetic examples and do not share private conversations or logs containing personal information.

---

이 안내는 확장프로그램 코드에 관한 것이며 AI 서비스, 브라우저, 배포 플랫폼의 개인정보 처리까지 설명하는 것은 아닙니다.

- 콘텐츠 스크립트는 `https://chatgpt.com/*`에서만 실행됩니다. 웹페이지의 구조, 버튼 문구, 응답 요소를 로컬에서 살펴 활동 상태를 감지합니다. 감지를 위해 페이지 텍스트를 일시적으로 읽거나 입력 양식 제출 이벤트를 감지할 수 있으나(입력 양식의 값은 추출하지 않습니다), 대화 내용, 프롬프트, 인증정보, 쿠키, 계정 정보를 확장 저장소에 수집하거나 외부 서버에 전송하도록 설계하지 않았습니다.
- 확장프로그램 내부 메시지와 세션 저장소에는 상태, 이전 상태, 서비스 종류, 시간, 브라우저 탭 ID 등 필요한 상태 정보만 저장합니다. 사용 시점에 관한 정보일 수 있으나 대화 내용은 아닙니다. 탭이 닫히면 해당 상태 항목을 제거합니다.
- `storage` 권한은 로컬 표시 설정 및 일시적 상태 관리에 사용합니다. 기존 동기화 설정은 한 번 로컬 저장소로 이전한 후 동기화 사본을 제거할 수 있습니다.
- 브라우저 콘솔에는 상태 변경 및 런타임 메타데이터가 표시됩니다. 페이지 세션 저장소의 선택적 진단 로그는 기본적으로 꺼져 있으며, 활성화 시 시간·상태·사유만 최대 100개 기록합니다. 웹페이지에서 접근 가능한 저장소이므로 개인적인 정보를 넣지 마세요. 로그 비활성화 및 삭제 방법은 [테스트 안내](tests/README.md)를 참고하세요.
- 확장프로그램 자체에 분석 도구, 추적 기능, 외부 API 호출이나 외부 백엔드가 없습니다. 웹사이트와 브라우저 자체의 네트워크 통신은 별개입니다.

## 제한적 이용, 보관 및 삭제

AI Visualizer는 [Chrome 웹스토어 사용자 데이터 정책](https://developer.chrome.com/docs/webstore/program-policies/policies)의 제한적 이용 요건에 따라 사용자 정보를 응답 상태 표시, 표시 설정 유지 및 선택적 로컬 문제 진단에 한정하여 처리합니다. 확장프로그램은 사용자 데이터를 판매하거나 광고·프로파일링에 사용하지 않으며 관리자 또는 외부 백엔드로 전송하지 않습니다. 관리자는 확장프로그램을 통해 사용자 데이터를 전달받거나 열람하지 않습니다. 기존 브라우저 동기화 설정의 이전 및 웹페이지 세션 저장소 사용은 위의 설명과 같습니다.

로컬 표시 설정은 팝업에서 변경할 수 있으며 확장프로그램 제거 시 삭제됩니다. 런타임 상태는 일시적으로 유지되며 탭 종료 시 해당 항목을 삭제합니다. 선택적 페이지 진단 키는 위 테스트 안내에 따라 직접 삭제할 수 있습니다. 확장프로그램 제거만으로 웹페이지 저장소도 삭제된다고 간주하지 마세요. 문제를 제보할 때는 합성 예시를 사용하고 실제 대화 내용이나 개인정보가 포함된 로그를 공유하지 마세요.
