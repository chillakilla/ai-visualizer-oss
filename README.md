# AI Visualizer

[한국어](README.ko.md)

A browser extension that visualizes ChatGPT's current state with customizable animated indicators. Independently maintained by **chillakilla**. It is not an official OpenAI or ChatGPT product, and is not sponsored or endorsed by OpenAI.

## Features

- Idle, thinking, answering, and complete indicators on chatgpt.com
- Five visualizer styles, configurable position, size, and icon-only display
- Korean and English interface with locally saved settings
- No API key or external server required

## Build and test locally

Prerequisites: Node.js and npm (tested with Node.js 24.24.0 and npm 11.21.3), and Chrome or a compatible Chromium browser.

```sh
npm ci
npm run build
npx playwright install chromium
npm test
npm run package
```

Open `chrome://extensions`, enable Developer mode, and choose **Load unpacked** to select the built project directory containing `manifest.json`. Reload ChatGPT. The package command also creates a ZIP suitable for reviewing the extension files.

Tests use synthetic pages and mocked extension APIs, not live ChatGPT accounts. DOM changes can affect detection; test in Chrome before distributing changes.

## Contributing and adapting

Contributions and independently branded forks are welcome, including support for other AI services. The current implementation supports only chatgpt.com.

- [Contributing](CONTRIBUTING.md)
- [Privacy and permissions](PRIVACY.md)
- [Security reports](SECURITY.md)

## License and branding

Original source code and public project documentation are MIT-licensed; see [LICENSE](LICENSE). Third-party notices are in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt). The official name and logo are treated separately from code licensing; see [BRAND.md](BRAND.md) before distributing a fork.
