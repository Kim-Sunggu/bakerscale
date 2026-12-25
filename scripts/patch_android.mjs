#!/usr/bin/env node
// `npx cap add android`가 만든 android/ 폴더를 베이커스케일 배포 설정으로 바꾼다.
// 여러 번 실행해도 결과가 같다(멱등).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const APP_ID = 'com.sgcodelab.bakerscale';
const APP_NAME = '베이커스케일';
const VERSION_CODE = 1;
const VERSION_NAME = '1.0.0';
const ICON_BACKGROUND = '#9C4F2B';

const ROOT = join(import.meta.dirname, '..');
const ANDROID = join(ROOT, 'android');
const RES = 'app/src/main/res';

const KEYSTORE_HEADER = `
// 키스토어 정보는 android/keystore.properties에서 읽는다. 저장소에 커밋하지 않는다.
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
`;

// storeFile은 keystore.properties가 있는 android/ 폴더 기준 경로다.
const RELEASE_SIGNING = `        release {
            if (keystorePropertiesFile.exists()) {
                keyAlias keystoreProperties['keyAlias']
                keyPassword keystoreProperties['keyPassword']
                storeFile rootProject.file(keystoreProperties['storeFile'])
                storePassword keystoreProperties['storePassword']
            }
        }
`;

const SIGNING_CONFIGS = `    signingConfigs {
        debug {
            // Android Gradle Plugin이 만드는 기본 디버그 키를 그대로 쓴다.
        }
${RELEASE_SIGNING}    }
`;

// 업로드 키가 없으면 디버그 키로 서명해 서명 없는 산출물이 나오지 않게 한다.
const BUILD_TYPES = `buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            signingConfig keystorePropertiesFile.exists() ? signingConfigs.release : signingConfigs.debug
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }`;

function replaceRequired(text, pattern, replacement, label) {
  if (!pattern.test(text)) throw new Error(`${label} 항목이 없습니다.`);
  return text.replace(pattern, replacement);
}

// `이름 {`부터 짝이 맞는 `}`까지의 위치를 찾는다. 없으면 null.
function findBlock(text, name) {
  const match = new RegExp(`(?<![\\w.])${name}\\s*\\{`).exec(text);
  if (!match) return null;
  let depth = 0;
  for (let i = match.index; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) return { start: match.index, end: i + 1 };
    }
  }
  throw new Error(`${name} 블록의 괄호가 맞지 않습니다.`);
}

// INTERNET을 포함한 모든 <uses-permission> 선언을 제거한다. 앱은 오프라인으로만 동작한다.
function patchManifest(text) {
  const patched = text.replace(
    /[ \t]*<(uses-permission(?:-sdk-\d+)?)\b[^>]*(?:\/>|>\s*<\/\1\s*>)[ \t]*(?:\r?\n)?/g,
    '',
  );
  if (patched.includes('<uses-permission')) {
    throw new Error('제거하지 못한 <uses-permission> 선언이 남아 있습니다.');
  }
  // 자동 백업(Google 클라우드)을 끄어 저장된 배합이 기기 밖으로 나가지 않게 한다(개인정보처리방침의 "기기 내부에만 저장"과 일치).
  const noBackup = patched.replace(/android:allowBackup="true"/g, 'android:allowBackup="false"');
  if (!noBackup.includes('android:allowBackup="false"')) {
    throw new Error('AndroidManifest.xml에 android:allowBackup 항목이 없습니다.');
  }
  return noBackup;
}

function patchStrings(text) {
  const values = {
    app_name: APP_NAME,
    title_activity_main: APP_NAME,
    package_name: APP_ID,
    custom_url_scheme: APP_ID,
  };
  return Object.entries(values).reduce(
    (result, [name, value]) =>
      replaceRequired(
        result,
        new RegExp(`(<string\\s+name="${name}"[^>]*>)[^<]*(</string>)`),
        `$1${value}$2`,
        `<string name="${name}">`,
      ),
    text,
  );
}

function patchSigning(text) {
  const block = findBlock(text, 'signingConfigs');
  if (!block) {
    const buildTypes = findBlock(text, 'buildTypes');
    if (!buildTypes) throw new Error('buildTypes 블록이 없습니다.');
    const lineStart = text.lastIndexOf('\n', buildTypes.start) + 1;
    return text.slice(0, lineStart) + SIGNING_CONFIGS + text.slice(lineStart);
  }

  const body = text.slice(block.start, block.end);
  if (body.includes("keystoreProperties['storeFile']")) return text;
  if (findBlock(body, 'release')) {
    throw new Error('signingConfigs.release가 이미 다른 내용으로 있습니다. 직접 확인하세요.');
  }
  const insertAt = text.indexOf('{', block.start) + 1;
  return `${text.slice(0, insertAt)}\n${RELEASE_SIGNING}${text.slice(insertAt).replace(/^[ \t]*\r?\n/, '')}`;
}

function patchBuildTypes(text) {
  const block = findBlock(text, 'buildTypes');
  if (!block) throw new Error('buildTypes 블록이 없습니다.');
  return text.slice(0, block.start) + BUILD_TYPES + text.slice(block.end);
}

function patchBuildGradle(text) {
  let result = text;
  if (!result.includes('def keystorePropertiesFile')) {
    result = replaceRequired(
      result,
      /^apply plugin: ['"]com\.android\.application['"][ \t]*\r?\n/m,
      (line) => line + KEYSTORE_HEADER,
      "apply plugin: 'com.android.application'",
    );
  }
  result = replaceRequired(result, /\bnamespace\s*=?\s*["'][^"']*["']/, `namespace = "${APP_ID}"`, 'namespace');
  result = replaceRequired(result, /\bapplicationId\s*=?\s*["'][^"']*["']/, `applicationId "${APP_ID}"`, 'applicationId');
  result = replaceRequired(result, /\bversionCode\s*=?\s*\d+/, `versionCode ${VERSION_CODE}`, 'versionCode');
  result = replaceRequired(result, /\bversionName\s*=?\s*["'][^"']*["']/, `versionName "${VERSION_NAME}"`, 'versionName');
  return patchBuildTypes(patchSigning(result));
}

function iconBackground() {
  return `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${ICON_BACKGROUND}</color>
</resources>
`;
}

const PATCHES = [
  { file: 'app/src/main/AndroidManifest.xml', apply: patchManifest },
  { file: `${RES}/values/strings.xml`, apply: patchStrings },
  { file: 'app/build.gradle', apply: patchBuildGradle },
  { file: `${RES}/values/ic_launcher_background.xml`, apply: iconBackground, create: true },
];

function applyPatch({ file, apply, create = false }) {
  const path = join(ANDROID, file);
  const exists = existsSync(path);
  if (!exists && !create) throw new Error('파일이 없습니다.');

  const before = exists ? readFileSync(path, 'utf8') : '';
  const after = apply(before);
  if (after === before) return '변경 없음';
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, after, 'utf8');
  return exists ? '수정함' : '생성함';
}

if (!existsSync(ANDROID)) {
  console.error('[patch_android] android/ 폴더가 없습니다. 먼저 `npx cap add android`를 실행하세요.');
  process.exitCode = 1;
} else {
  for (const patch of PATCHES) {
    try {
      console.log(`[patch_android] ${patch.file}: ${applyPatch(patch)}`);
    } catch (error) {
      console.error(`[patch_android] 실패 android/${patch.file}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
