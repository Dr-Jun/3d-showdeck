<div align="center">

# ✦ 3D Showdeck ✦

### 어떤 주제든 영화처럼 재생되는 발표로 — HTML 파일 하나에 담는 Claude 스킬.

실시간 3D, 직접 짠 셰이더, 글자 단위 타이포그래피, 논지를 이어 주는 전환, 직접 합성한 배경음.<br>
슬라이드도, 동영상 파일도, 인터넷도 필요 없습니다. **더블클릭하고 발표하세요.**

<br>

[![Claude Skill](https://img.shields.io/badge/Claude-Skill-ff7ab8?style=for-the-badge&labelColor=0a0e1c)](skills/3d-showdeck/SKILL.md)
[![품질 기준](https://img.shields.io/badge/품질_기준-22개_항목-ffd27a?style=for-the-badge&labelColor=0a0e1c)](skills/3d-showdeck/references/quality-bar.md)
[![실행 예시](https://img.shields.io/badge/▶_실행_예시-덱_4개-7aa2ff?style=for-the-badge&labelColor=0a0e1c)](https://awesomejun.github.io/3d-showdeck/demo/)

![Built with Claude Fable 5.2](https://img.shields.io/badge/built_with-Claude_Fable_5.2-d97757?style=flat-square&labelColor=1a1a1a)
![Built with Claude Opus 5.5](https://img.shields.io/badge/built_with-Claude_Opus_5.5-d97757?style=flat-square&labelColor=1a1a1a)
![WebGL 2](https://img.shields.io/badge/WebGL-2.0-990000?style=flat-square&labelColor=1a1a1a)
![single file](https://img.shields.io/badge/결과물-HTML_1개-6ff0c2?style=flat-square&labelColor=1a1a1a)
![offline](https://img.shields.io/badge/네트워크_요청-0-5ad1ff?style=flat-square&labelColor=1a1a1a)
![license](https://img.shields.io/badge/license-MIT-b28cff?style=flat-square&labelColor=1a1a1a)

[English](README.md) · **한국어**

[목표](#-목표) · [방법](#-방법) · [품질 기준](#-품질-기준) · [실행 예시](#-실행-예시) · [구성](#-구성) · [사용법](#-사용법)

<br>

<img src="docs/media/hero.webp" width="49%" alt="실행 예시 1: 입자가 제목으로 모이고 DNA 나선이 신경망이 됨">
<img src="docs/media/opus/anim-title.webp" width="49%" alt="실행 예시 2: 구름 바다 위에서 빛의 실이 2030을 씀">

<sub>스킬로 만든 실행 예시 두 개. 모든 프레임을 WebGL 2로 실시간 렌더링합니다.</sub>

</div>

---

## 🎯 목표

주제와 자료를 주면, 영화처럼 흘러가는 발표를 **확인 가능한 22개 기준**에 맞춰 만드는 것이 이 스킬의 목표입니다. 주제는 커리어 계획, 제품 출시, 연구 결과, 강의, 피칭 무엇이든 됩니다.
- 오프라인 HTML 파일 하나, 네트워크 요청 0건
- 직접 짠 셰이더, 모델 파일 0개
- 장면마다 그림을 다음 생각으로 바꿔 주는 전환
- 합성한 배경음
- 발표자 도구: 노트, 전체 보기, 자동 재생

이 스킬은 **템플릿이 아니라 방법**입니다. 복사할 장면은 없습니다. 이야기, 3D 세계, 오브젝트, 전환, 소리를 매번 그 주제에서 새로 설계합니다.

## 🧭 방법

```mermaid
flowchart LR
  A[🎯 기준 정하기<br/>22개 항목] --> B[📚 사실 수집<br/>출처와 함께]
  B --> C[💡 메시지 → 물리적 아이디어<br/>장면당 오브젝트 1개, 컷당 동작 1개]
  C --> D[📝 장면 표<br/>호흡 · 전환 · 처음과 끝 잇기]
  D --> E{🚦 독창성 점검}
  E -- 예전 덱과 비슷함 --> C
  E --> F[🛠️ 장면을 처음부터 제작<br/>렌더링 라이브러리 위에서]
  F --> G[🔍 모든 컷 확인<br/>요청 0 · 오류 0]
  G --> H[📏 22개 항목 채점]
  H -- 부족한 점 --> F
  H --> I[🔒 공개판 · 🌐 번역]
```

1. **기준을 정합니다.** 22개 항목에서 시작합니다. 참고할 덱을 가져왔다면 브라우저로 모든 컷을 캡처하고, 렌더링·애니메이션·소리를 읽어 냅니다. 기법만 가져오고 내용은 가져오지 않습니다.
2. **사실 먼저.** 화면의 모든 숫자에 출처가 있어야 합니다.
3. **메시지를 물리적 아이디어로 바꿉니다.** 주장 하나를 실제 크기의 양으로 바꾸고, 장면마다 오브젝트 하나, 컷마다 동작 하나를 정합니다. 주제 고유의 매체(문서, 부품, 화면)를 계속 등장하는 재료로 씁니다.
4. **장면 표를 짭니다.** 첫 1분 안의 반전, 장면마다 핵심 컷 하나, 장면 쌍마다 새로 만든 전환, 처음으로 돌아오는 마무리를 넣습니다.
5. **독창성 점검.** 다른 덱에 그대로 옮겨 넣어도 되는 장면이면 다시 설계합니다.
6. **모든 장면을 처음부터 만듭니다.** 렌더링 라이브러리 위에서 만들고, 라이브러리에 없는 효과는 새로 넣습니다.
7. **모든 컷을 확인하고 22개 항목을 채점해** 부족한 점을 보고합니다.

## 📏 품질 기준

[`quality-bar.md`](skills/3d-showdeck/references/quality-bar.md)에 확인할 수 있는 22개 항목이 다섯 묶음으로 있습니다. 예를 들면 이렇습니다.

| 묶음 | 예 |
|---|---|
| 이야기 | 8–15장면, 장면당 2–4컷 · 장면마다 9–14초 핵심 컷 · 60초 안의 반전 · 전환의 70% 이상을 새로 제작 · 끝이 처음으로 돌아옴 |
| 글자 | 글자 단위 등장, 크기 바뀌면 다시 그림 · 제목 70–112 px, 결정타 문구 160–240 px · 제목 12단어 이하 · 숫자마다 출처 |
| 화면 | HDR → 블룸 → AgX/ACES → 색 보정 → 그레인 → 디더 · 이야기에 따라 바뀌는 색 · 한 컷에 깊이 단서 3개 이상 · 모델 파일 없이 절차적 3D · 로그 스케일 비행 |
| 움직임·소리 | 시야각과 기울기까지 키프레임한 카메라 · 앞뒤로 감을 수 있는 컷 · 한 조성으로 합성한 배경음, 화면 사건에 맞춘 효과음 |
| 발표 | 노트·노트 창·전체 보기·바로가기·넘김 표시 · 전체 미리 렌더링 · 프레임 중앙값 16.7 ms 이하 · 해상도 자동 조절 |

함께 든 차이 표에는 들어 있는 라이브러리가 이미 하는 것과, 새 덱이 직접 만들어야 하는 것이 정리돼 있습니다.

## 🎬 실행 예시

이전에 스킬을 실행해 만든 기록입니다. 같은 주제(익명 처리한 연구 커리어 발표)를 두 모델에게 맡겼습니다.
템플릿이 아니라 근거로 보여 드리는 것이고, 22개 기준에는 여러 곳에서 미치지 못합니다(차이 표 참고).

| | 실행 1 · Claude Fable 5.2 | 실행 2 · Claude Opus 5.5 |
|---|:---:|:---:|
| 🇰🇷 한국어 | [**▶ 보기**](https://awesomejun.github.io/3d-showdeck/demo/fable/vision2030.ko.html) | [**▶ 보기**](https://awesomejun.github.io/3d-showdeck/demo/opus/vision2030.ko.html) |
| 🇺🇸 English | [**▶ Play**](https://awesomejun.github.io/3d-showdeck/demo/fable/vision2030.en.html) | [**▶ Play**](https://awesomejun.github.io/3d-showdeck/demo/opus/vision2030.en.html) |
| 세계 | 입자 은하, 금빛 트로피, 3D 책, 로봇 실험실, 새벽 도로 | 빛의 실이 가로지르는 하나의 구름 바다 |
| 분량 | 10장면 · 38컷 | 8장면 · 31컷 |

**조작:** `→` / 클릭 다음 · `←` 이전 · `F` 전체 화면 · `M` 소리 · `N` 노트 · `P` 노트 창 · `O` 전체 보기 · `A` 자동 재생 · `H` 도움말.
컷이 끝나면 `●●○ 다음 ›` 이 떠서 넘길 때를 알려 줍니다.

<details>
<summary><b>실행 1 장면</b></summary>
<img src="docs/media/scenes.ko.jpg" width="100%" alt="실행 1 전체 장면">
</details>

<details>
<summary><b>실행 2 장면과 전환</b></summary>

<table>
<tr>
<td width="50%" align="center"><img src="docs/media/opus/transition-shatter.webp" alt="shatter 전환"><br><b>shatter</b> · 화면이 유리 조각으로 깨짐</td>
<td width="50%" align="center"><img src="docs/media/opus/transition-portal.webp" alt="portal 전환"><br><b>portal</b> · 화면이 다음 세계 속 카드가 됨</td>
</tr>
<tr>
<td align="center"><img src="docs/media/opus/transition-page.webp" alt="page 전환"><br><b>page</b> · 책장이 넘어감</td>
<td align="center"><img src="docs/media/opus/transition-thread.webp" alt="thread 전환"><br><b>thread</b> · 빛의 실이 화면을 태움</td>
</tr>
</table>

<img src="docs/media/opus/contact-sheet.en.jpg" width="100%" alt="실행 2의 모든 컷과 전환 중간 화면">
</details>

## 📦 구성

```text
skills/3d-showdeck/              ← 스킬 (이 폴더를 복사)
├── SKILL.md                     목표, 10단계 방법, 독창성 점검, 채점
├── references/
│   ├── quality-bar.md           목표: 22개 항목, 방법, 차이 표
│   ├── storyboard.md            사실 → 물리적 아이디어 → 장면 표 → 대본
│   ├── look.md                  렌더링 기법: 화면 처리, 깊이, 크기, 카메라, 글자, 전환
│   ├── readability.md · verify.md · public-release.md
│   └── stage-kit.md · stage-kit-audio.md · world-kit.md     라이브러리 API
├── engines/                     렌더링 라이브러리, 장면 없음
│   ├── stage-kit/               Node 빌드 · 입자, PBR 소품, 전환 13종, 발표자 UI, 합성 오디오
│   └── world-kit/               Python 빌드 · HDR 세계, 포털 전환, 유리 깨짐, 책장 넘김, 전체 검증 도구
└── scripts/                     privacy_scan.py · fake_pages.py

examples/                        ← 스킬 밖: 두 실행 예시의 소스 (읽기용)
demo/                            빌드된 예시 덱
```

## 🚀 사용법

```bash
git clone https://github.com/awesomejun/3d-showdeck.git
cp -R 3d-showdeck/skills/3d-showdeck ~/.claude/skills/      # Claude Code 개인 스킬
```

그다음 Claude에게 요청합니다. 예: *"이 메모로 우리 제품 출시를 3D 쇼덱으로 만들어줘."*
Claude는 먼저 그 주제에 맞는 물리적 아이디어와 장면 표를 제안하고, 승인받은 뒤에 만듭니다.

<details>
<summary><b>직접 빌드하기</b></summary>

```bash
# stage-kit
cd skills/3d-showdeck/engines/stage-kit && npm install && python3 -m pip install fonttools brotli
cp -R new-deck ~/my-deck            # 부트 파일 + 빈 장면 목록. 장면은 ~/my-deck/scenes에 직접 작성
node build.mjs ~/my-deck ~/my-deck/dist/deck.html

# world-kit
cd skills/3d-showdeck/engines/world-kit && pip install fonttools brotli playwright pillow && python3 -m playwright install chromium
cp -R new-deck ~/my-deck2
python3 -I tools/build.py ~/my-deck2 0.1.0
python3 -I tools/verify.py ~/my-deck2/build/*_v0.1.0.html ~/my-deck2/verify/0.1.0
```

폰트(페이퍼로지, 나눔, SIL OFL)는 저장소에 없습니다. 각 라이브러리의 `fonts/README.md` 또는 `vendor/fonts/README.md`를 참고하세요.
</details>

## 🔒 예시 내용에 대해

두 예시 덱은 모두 익명 처리했습니다. 이름, 기관, 지원 내역, 이직 계획, 가족 계획은 빼거나 바꿨습니다.
문서 이미지와 표지는 모두 실제 문서가 아닌 예시 이미지입니다.

## 📜 라이선스와 만든 이

- 코드: [MIT](LICENSE). three.js는 MIT, 데모에 내장된 폰트는 SIL OFL 1.1입니다. [NOTICE.md](NOTICE.md) 참고.
- 실행 예시 1과 `stage-kit`: **Claude Fable 5.2**
- 실행 예시 2와 `world-kit`: **Claude Opus 5.5**
- 스킬 방법, 품질 기준 분석, 저장소 정리: Claude Opus 5.5
