# 한글 → 영어 이슈 번역기

한글로 작성한 이슈를 영어로 번역해주는 Chrome 확장 프로그램입니다.  
Summary, Frequency, Pre-Condition, Steps, Actual Result, Expected Result 필드별로 입력·번역할 수 있습니다.

---

## 주요 기능

- **사이드 패널**: 확장 프로그램 아이콘 클릭 시 오른쪽에 고정된 사이드 패널 열림
- **필드별 입력·번역**: 이슈 템플릿에 맞춘 6개 필드 개별 번역
- **우클릭 번역**: 웹 페이지에서 텍스트 선택 후 우클릭 → "한글을 영어로 번역"
- **양방향 복사**: 영문과 한글을 구분선으로 나눠 한 번에 복사 (카테고리명에 `[ ]` 표기)
- **Steps 번호 자동 표기**: 여러 줄 입력 시 `1.`, `2.`, `3.` 순서 자동 추가
- **다크/라이트 모드**: 테마 토글 버튼으로 전환, 설정 저장
- **Refresh 버튼**: 모든 필드 초기화

---

## 설치 방법

1. Chrome에서 `chrome://extensions/` 접속
2. 우측 상단 **개발자 모드** 활성화
3. **압축해제된 확장 프로그램을 로드합니다** 클릭
4. 이 폴더(`translate issue`) 선택

---

## 사용 방법

### 사이드 패널에서 번역

1. 툴바의 확장 프로그램 아이콘 클릭
2. 각 필드에 한글 입력 (Summary, Frequency, Pre-Condition, Steps, Actual Result, Expected Result)
3. **번역하기** 버튼 클릭
4. **전체 결과 복사** 버튼으로 영문 + 한글 결과를 한 번에 복사

**팁**
- `Tab` 키로 다음 필드로 이동
- 🌙/☀️ 버튼으로 다크/라이트 모드 전환
- 🔄 버튼으로 모든 필드 초기화

### 우클릭으로 선택 텍스트 번역

- 웹 페이지에서 한글 텍스트 드래그 선택
- 우클릭 → **한글을 영어로 번역** 선택
- 화면 우측 상단에 번역 결과 토스트 표시

### 복사 형식 예시

```
[Summary]
An error occurs when clicking the login button

[Steps]
1. Access the login page
2. Click the login button

──────────────

[Summary]
로그인 버튼 클릭 시 에러 발생

[Steps]
1. 로그인 페이지 접속
2. 로그인 버튼 클릭
```

---

## 번역 API

**[MyMemory Translation API](https://mymemory.translated.net/)** 사용

| 항목 | 내용 |
|------|------|
| API 키 | 불필요 (무료) |
| 일일 한도 | 약 1,000단어 |
| 지원 언어 | 한국어 → 영어 (`ko\|en`) |

---

## 파일 구조

```
translate issue/
├── manifest.json      # 확장 프로그램 설정 (Manifest V3)
├── sidepanel.html     # 사이드 패널 UI
├── popup.html         # (레거시) 팝업 UI
├── popup.css          # 스타일 (라이트/다크 모드)
├── popup.js           # 번역 로직, 필드 처리, 테마
├── background.js      # 서비스 워커 (컨텍스트 메뉴, 선택 텍스트 번역)
├── icons/             # 확장 프로그램 아이콘 (16, 48, 128px)
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── generate-icons.html # 아이콘 생성 도구
└── README.md
```

---

## 아이콘 커스터마이징

1. `generate-icons.html`을 브라우저에서 열기
2. "아이콘 생성 및 다운로드" 버튼 클릭
3. 다운로드된 `icon16.png`, `icon48.png`, `icon128.png`를 `icons/` 폴더에 저장

---

## 요구 사항

- Chrome 114 이상 (사이드 패널 지원)
- Manifest V3
