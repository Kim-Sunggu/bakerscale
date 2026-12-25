# 테스트 명세

- 실행: `npm test` (`node --test tests/`, Node 24 이상)
- 총 32건: 단위 테스트 22건(`tests/unit.test.mjs`) + 정적·무결성 검사 10건(`tests/static.test.mjs`)
- `tests/index.js`는 두 파일을 불러오는 진입점입니다. Node 24는 `--test`에 준 폴더를 모듈로 해석하므로 이 파일이 있어야 `node --test tests/`가 동작합니다.

## 단위 테스트

표의 재료는 `이름 값 분류`로 적었습니다.

| 번호 | 대상 | 입력 | 기대값 |
|---|---|---|---|
| U-01 | `calcFromPercentages` | 500, [강력분 100 flour, 물 65 liquid, 소금 2 other] | ok, totalWeight 835, totalPct 167, hydrationPct 65, 물 325g |
| U-02 | `calcFromPercentages` | 0, U-01과 같은 재료 | ok false, error 있음 |
| U-03 | `calcFromPercentages` | -100, U-01과 같은 재료 | ok false |
| U-04 | `calcFromPercentages` | 300, [강력분 70 flour, 통밀 30 flour, 물 72 liquid] | 강력분 210g, 통밀 90g, hydrationPct 72 |
| U-05 | `calcFromWeights` | [강력분 400 flour, 물 280 liquid, 소금 8 other] | ok, flourWeight 400, 물 70%, 소금 2%, hydrationPct 70 |
| U-06 | `calcFromWeights` | [설탕 100 sugar] | ok false |
| U-07 | `calcFromWeights` | [] | ok false |
| U-08 | `scaleRecipeByFactor` | [박력분 100 flour, 버터 55 fat], 1.44, 1 | 박력분 144, 버터 79, totalWeight 223 |
| U-09 | `scaleRecipeByFactor` | U-08과 같은 재료, 0.55, 0.1 | 박력분 55, 버터 30.3 |
| U-10 | `calcPanVolume` | round, d 15, h 7 | ok, area 176.71 ± 0.01, volume 1237.0 ± 0.1 |
| U-11 | `calcPanVolume` | chiffon, d 17, innerD 7, h 8 | ok, area 188.50 ± 0.01 |
| U-12 | `calcPanVolume` | chiffon, d 15, innerD 16, h 8 | ok false |
| U-13 | `calcPanVolume` | rect, w 20, l 0, h 5 | ok false |
| U-14 | `calcPanFactor` | round 15×7 → round 18×7, useHeight false | ok, factor 1.44 |
| U-15 | `calcPanFactor` | round 15×7 → round 18×10, useHeight true | ok, factor 2.057 |
| U-16 | `calcWaterTemp` | 희망 26, 실내 22, 밀가루 21, 마찰 24 | ok, multiplier 3, waterTemp 11, warning null |
| U-17 | `calcWaterTemp` | U-16 + 사전반죽 20 | ok, multiplier 4, waterTemp 17 |
| U-18 | `calcWaterTemp` | 희망 24, 실내 35, 밀가루 30, 마찰 28 | ok, waterTemp -21, warning 문자열 |
| U-19 | `convertIngredient` | 1 cup → g, gPerCup 120, gPerMl 0.5 | ok, value 120 |
| U-20 | `convertIngredient` | 1 tbsp → g, gPerCup 120, gPerMl 0.5 | ok, value 7.5 |
| U-21 | `filterRecipes` | RECIPES, `식 빵`, `all` | 1건 이상, 모든 결과의 이름·영문명·태그 중 하나가 식빵을 포함 |
| U-22 | `validateBackupJson` | `{"broken":` / `serializeBackup`으로 만든 배합 1개 | ok false / ok, recipes 1개 |

## 정적·무결성 검사

`android/` 폴더가 있으면 S-06~S-08은 실제 Android 파일을 검사합니다. 이때는 `node scripts/patch_android.mjs`를 먼저 실행해야 통과합니다.

| 번호 | 대상 | 검사 내용 | 기대값 |
|---|---|---|---|
| S-01 | `www/js/data/recipes.js` | 개수, 분류, 가루 합계, 재료 수, 중복 | 60개, 5개 분류 각 12개, 가루 100 ± 0.5%, 재료 4개 이상, id·name·nameEn 중복 0 |
| S-02 | `www/js/data/ingredients.js` | 개수, 분류, 밀도 값 | 45개, 12/8/10/7/8, 모두 양수, gPerMl = gPerCup ÷ 240, id 중복 0 |
| S-03 | `www/js/data/pans.js` | 개수, 모양, 치수 | 20개, 모양 5종, 전부 `calcPanVolume` 통과, id 중복 0 |
| S-04 | `www/**/*.{html,js,css}` | 외부 URL | 0건 |
| S-05 | `www/**/*.js` | `fetch(`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` | 0건 |
| S-06 | `package.json`, `android/app/build.gradle`(있으면) | `admob`, `play-services-ads`, `billing`, `firebase` | 0건 |
| S-07 | `AndroidManifest.xml`(있으면), 없으면 `scripts/patch_android.mjs` | 권한 선언 / 권한 제거 로직 | `<uses-permission` 0건 / `uses-permission`과 `INTERNET` 포함 |
| S-08 | `capacitor.config.json`, `android/app/build.gradle`(있으면), 없으면 `scripts/patch_android.mjs` | 앱 ID | `com.sgcodelab.bakerscale` |
| S-09 | `PRIVACY.md` | 문의처, 시행일 | `schato0904@gmail.com`, `2026-12-26` 포함 |
| S-10 | `www/js/app.js` | `.innerHTML` | 0건 |
