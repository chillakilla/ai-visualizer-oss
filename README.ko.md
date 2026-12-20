# AI Visualizer

[English](README.md)

ChatGPT의 현재 상태를 사용자 설정에 맞춘 애니메이션으로 보여주는 브라우저 확장프로그램입니다. **chillakilla**가 독립적으로 관리하며 OpenAI 또는 ChatGPT의 공식 제품이 아니고, 해당 서비스의 지원이나 보증을 받는다고 주장하지 않습니다.

## 기능

- chatgpt.com에서 대기, 생각 중, 답변 중, 완료 상태 표시
- 5가지 시각화 스타일과 위치, 크기, 아이콘 전용 표시 설정
- 한국어·영어 UI, 로컬 설정 저장
- API 키 또는 외부 서버 불필요

## 빌드 및 테스트

Node.js와 npm(Node.js 24.24.0, npm 11.21.3에서 테스트), Chrome 또는 호환 Chromium 브라우저가 필요합니다.

```sh
npm ci
npm run build
npx playwright install chromium
npm test
npm run package
```

`chrome://extensions`에서 개발자 모드를 켠 후 **압축해제된 확장 프로그램을 로드합니다**를 선택하고, 빌드된 `manifest.json`이 있는 프로젝트 폴더를 지정합니다. ChatGPT 페이지를 새로고침하세요. 패키징 명령으로 배포 파일 검토용 ZIP도 만들 수 있습니다.

자동 테스트는 합성 페이지와 모의 확장 API를 사용하며 실제 ChatGPT 계정을 사용하지 않습니다. 사이트의 DOM 구조 변경으로 감지 기능이 영향을 받을 수 있으므로 배포 전 Chrome에서 테스트하세요.

## 기여 및 파생 프로젝트

다른 AI 서비스를 지원하는 프로젝트를 포함해 독립적인 브랜드의 포크와 코드 기여를 환영합니다. 현재 구현은 chatgpt.com만 지원합니다.

- [기여 안내](CONTRIBUTING.md)
- [개인정보 및 권한](PRIVACY.md)
- [보안 제보](SECURITY.md)

## 라이선스 및 브랜드

원본 소스 코드와 공개 문서는 [MIT 라이선스](LICENSE)를 따릅니다. 제3자 라이브러리는 [고지 문서](THIRD_PARTY_NOTICES.txt)를 참고하세요. 공식 명칭과 로고의 사용은 코드 라이선스와 별개이며, 파생 프로젝트의 배포 전 [브랜드 안내](BRAND.md)를 확인하세요.
