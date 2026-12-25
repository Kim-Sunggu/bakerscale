# 베이커스케일 (BakerScale) v1.0.0

광고·로그인 없는 오프라인 제빵퍼센트, 팬 환산, 물 온도 계산기입니다. Capacitor 9와 순수 HTML/CSS/JS로 만든 Android 앱이며, 네트워크와 Android 권한을 쓰지 않습니다.

- 패키지명: `com.sgcodelab.bakerscale`
- 버전: versionName `1.0.0`, versionCode `1`
- Play 표기: `베이커스케일 - 베이킹 비율·팬 환산`

## 화면

| 탭 | 기능 |
|---|---|
| 비율 계산기 | `% → g`, `g → %` 양방향 계산, 총 반죽 무게·제빵퍼센트·수화율, 배합 저장 |
| 팬 환산기 | 팬 프리셋 20종 또는 직접 입력, 면적·부피 기준 배수, 현재 배합에 배수 적용 |
| 온도·계량 | 희망 반죽 온도(DDT)에 맞는 물 온도, 재료 45종의 무게·부피 변환 |
| 레시피 도감 | 기본 레시피 60종 검색·분류, 계산기로 불러오기 |
| 내 레시피 | 저장 배합 관리(최대 200개), JSON 백업·복원, 글자 크기, 데이터 초기화 |

수화율은 분류가 `액체`인 재료만으로 계산합니다. 반죽에 넣는 우유는 `액체`, 이름에 `(필링)`이 붙은 재료는 속 재료로 보아 수화율에서 뺍니다.

## 폴더 구조

```
bakerscale/
  package.json, capacitor.config.json
  www/                      앱 화면과 로직 (앱에 그대로 들어감)
    index.html, css/style.css
    js/app.js               화면 동작
    js/core/                DOM을 쓰지 않는 계산·저장 규칙
    js/data/                레시피 60, 재료 45, 팬 20
  tests/                    단위 테스트 22건, 정적 검사 10건
  scripts/patch_android.mjs android/ 폴더에 앱 ID·버전·서명·권한 설정 적용
  scripts/generate_icon.py  앱 아이콘, 스플래시, 스토어 그래픽 생성
  .github/workflows/        GitHub Actions 자동 빌드
  docs/TEST_SPEC.md         테스트 명세
```

`android/`와 `assets/`는 아래 명령으로 만들어지므로 처음에는 없습니다.

## 로컬 실행

필요한 것: Node.js 24 이상, JDK 21, Android SDK, Python 3와 Pillow(`python3 -m pip install pillow`).

```bash
npm install
npx cap add android
npx cap sync android
node scripts/patch_android.mjs
python3 scripts/generate_icon.py
```

- `patch_android.mjs`는 여러 번 실행해도 결과가 같습니다. `android/`를 다시 만들었다면 두 스크립트도 다시 실행하세요.
- `www/`를 고친 뒤에는 `npx cap sync android`를 실행해야 앱에 반영됩니다.
- `generate_icon.py`는 스토어 등록용 `assets/icon-512.png`, `assets/feature-graphic-1024x500.png`도 만듭니다. 한글 글꼴(나눔고딕 또는 Noto Sans CJK)이 없으면 피처 그래픽 문구가 영문으로 들어갑니다.

## 테스트

```bash
npm test
```

`android/` 폴더가 있으면 매니페스트와 `build.gradle`도 함께 검사하므로 `patch_android.mjs`를 먼저 실행하세요.

## 빌드

```bash
cd android && ./gradlew assembleDebug assembleRelease bundleRelease
```

- 디버그 APK: `android/app/build/outputs/apk/debug/app-debug.apk`
- 릴리스 APK: `android/app/build/outputs/apk/release/app-release.apk` (itch.io 등 직접 배포용)
- 릴리스 AAB: `android/app/build/outputs/bundle/release/app-release.aab`

`android/keystore.properties`가 없으면 릴리스 AAB도 디버그 키로 서명됩니다. 빌드 확인용이며 Play Console에는 올릴 수 없습니다.

## GitHub Actions

`main` 브랜치에 푸시하거나 풀 리퀘스트를 열면 테스트와 빌드가 실행됩니다. Actions 탭에서 **Build Android (APK & AAB)** 를 골라 직접 실행할 수도 있습니다. 결과물은 실행 화면 아래의 Artifacts에서 14일 동안 받을 수 있습니다.

- `bakerscale-debug-apk`: 기기 테스트용 APK
- `bakerscale-release-apk`: itch.io 등 직접 배포용 릴리스 APK (아래 시크릿을 등록했을 때)
- `bakerscale-release-aab`: Play Console 업로드용 AAB (아래 시크릿을 등록했을 때)

`node_modules/`, `android/keystore.properties`, `*.keystore`, `*.jks`는 저장소에 커밋하지 마세요. Capacitor가 만드는 `android/.gitignore`는 키스토어 파일을 막아 주지 않습니다.

## 릴리스 서명

1. 업로드 키를 만듭니다. 물어보는 비밀번호는 잊지 않게 보관하세요.

   ```bash
   keytool -genkeypair -v -keystore bakerscale-upload.keystore -storetype PKCS12 -alias bakerscale -keyalg RSA -keysize 2048 -validity 10000
   ```

2. 키스토어를 한 줄짜리 텍스트로 바꿉니다.

   ```bash
   base64 -w 0 bakerscale-upload.keystore > keystore.base64.txt   # Linux
   base64 -i bakerscale-upload.keystore -o keystore.base64.txt    # macOS
   ```

3. GitHub 저장소의 Settings → Secrets and variables → Actions에 네 개를 등록합니다.

   | 시크릿 | 값 |
   |---|---|
   | `ANDROID_KEYSTORE_BASE64` | `keystore.base64.txt`의 내용 |
   | `KEYSTORE_PASSWORD` | 키스토어 비밀번호 |
   | `KEY_ALIAS` | `bakerscale` |
   | `KEY_PASSWORD` | 키스토어 비밀번호와 같은 값 (PKCS12는 두 비밀번호가 같습니다) |

로컬에서 서명하려면 키스토어를 `android/app/`에 두고 `android/keystore.properties`를 만듭니다. `storeFile`은 `android/` 폴더 기준 경로입니다.

```properties
storeFile=app/bakerscale-upload.keystore
storePassword=비밀번호
keyAlias=bakerscale
keyPassword=비밀번호
```

키스토어를 잃어버리면 같은 키로 업데이트할 수 없습니다. 저장소 밖의 안전한 곳에 백업하세요.

## 릴리스 체크리스트

기기 확인

- [ ] 비행기 모드에서 앱이 열리고 다섯 화면이 모두 동작한다.
- [ ] 배합을 저장하고 앱을 완전히 종료했다가 열어도 남아 있다.
- [ ] 「텍스트 복사」로 복사한 백업을 다시 가져올 수 있다. Capacitor 기본 WebView는 파일 다운로드를 처리하지 않으므로 「파일로 저장」은 동작하지 않을 수 있다.
- [ ] 다크 모드에서도 상태 표시줄 아이콘이 보인다.

Google Play

- [ ] Play Console 개발자 등록비 $25를 결제했다.
- [ ] 개인 계정이면 비공개 테스트에 테스터 12명이 14일 연속 참여했다.
- [ ] 유료 앱으로 설정하고 가격을 ₩3,900 / $2.99로 정했다. 무료로 출시한 앱은 나중에 유료로 바꿀 수 없다.
- [ ] `PRIVACY.md`를 공개 웹 주소에 올리고 개인정보처리방침 URL로 등록했다.
- [ ] 데이터 보안 양식에 수집·공유 데이터 없음으로 답했다.
- [ ] `assets/icon-512.png`, `assets/feature-graphic-1024x500.png`, 화면 캡처를 등록했다.
- [ ] 업로드 키로 서명한 AAB를 올렸다.

itch.io

- [ ] 가격을 $2.99로 정했다.
- [ ] 업로드 키로 서명한 릴리스 APK(`cd android && ./gradlew assembleRelease`)를 올렸다. 디버그 APK는 판매용이 아니다.

다음 버전을 낼 때는 `scripts/patch_android.mjs`의 `VERSION_CODE`를 1 올리고, 버전 이름을 같은 파일의 `VERSION_NAME`, `package.json`, `www/index.html`의 앱 정보에서 함께 바꿉니다.

## 라이선스와 제작 고지

Copyright (c) 2026 김성구 (SG CodeLab). All rights reserved. 자세한 내용은 `LICENSE.txt`를 보세요. 개인정보처리방침은 `PRIVACY.md`에 있습니다.

본 앱은 생성형 AI(Claude)의 도움으로 제작되었으며 자동화 테스트로 검증되었습니다. 사람의 전문 검수를 거치지 않은 계산 보조 도구입니다.
