# Android AAB 출시 절차

Play Console에 새 버전을 올릴 때마다 반복하는 절차다. 2026-10-15 release 키스토어 설정 이후 기준.

## 매번 업데이트할 때 할 일

**2026-12-22 기준 — `mobile/android/`는 저장소에 커밋되지 않는다(gitignored).** 세션이 바뀌면 그 디렉터리 자체가 없을 수 있고, 아래 2~3단계를 매번 새로 해야 한다.

1. **코드 수정**
2. **네이티브 프로젝트 생성·버전 올리기** — `mobile/android/`가 없으면 먼저 생성한다. 버전은 `mobile/android/app/build.gradle`이 아니라 **`mobile/app.json`**(`expo.version`, `expo.android.versionCode`)과 `mobile/package.json`(`version`)에서 올린다 — Expo Continuous Native Generation이라 `android/`를 새로 만들 때마다 `app.json` 값을 그대로 읽어 `build.gradle`을 생성하기 때문에, `build.gradle`을 직접 고쳐봐야 다음 prebuild에서 날아간다.
   ```bash
   # app.json의 version/android.versionCode, package.json의 version 먼저 올린 뒤
   cd mobile && npx expo prebuild --platform android --clean
   ```
   안드로이드 SDK 경로를 못 찾으면(`SDK location not found`) `mobile/android/local.properties`에 **슬래시로** 적는다(백슬래시는 .properties 이스케이프 규칙과 얽혀 깨지기 쉬움):
   ```
   sdk.dir=E:/Android/sdk
   ```
3. **release 서명 설정 복원** — `expo prebuild`가 만드는 기본 `app/build.gradle`은 release도 debug 키로 서명하게 돼 있다(`signingConfig signingConfigs.debug`). `keystore.properties`가 gitignored라 이것도 매번 사라지므로, `app/build.gradle`의 `android { signingConfigs { ... } buildTypes { release { ... } } }`에 release 서명 분기를 다시 넣어야 한다 — 정확한 코드와 함정은 아래 "서명 설정 재구성" 참고. `mobile/android/keystore.properties`(gitignored, **android/ 루트에 둔다, app/ 안이 아님**)에 등록된 release 키스토어가 쓰인다.
4. **AAB 빌드**
   ```bash
   cd mobile/android
   ./gradlew bundleRelease --no-daemon
   ```
   결과물: `mobile/android/app/build/outputs/bundle/release/app-release.aab`. **반드시 서명 확인**(아래 "빌드 후 검증" 참고) — 조용히 debug 서명으로 빌드돼도 `BUILD SUCCESSFUL`은 똑같이 뜬다.
5. **Play Console에 업로드**
   - 지금처럼 비공개 테스트 트랙에 새 버전 추가, 또는
   - 나중에 프로덕션 액세스를 받은 뒤엔 "프로덕션" 트랙에 바로 업로드 가능
   - 출시 노트 작성 → 저장 → "검토를 위해 Google에 버전 전송"
6. **Google 검토 대기** — 보통 몇 시간~며칠. 승인되면 자동 배포(단계적 출시 비율 설정 가능).

## 서명 키

- 파일: `E:\창훈\FireWatch-release-keystore\firewatch-release.keystore` (저장소 밖, 로컬 전용)
- 비밀번호·지문: `E:\창훈\FireWatch-release-keystore\release-keystore-passwords.txt`
- **이 키를 분실하면 이 앱의 업데이트를 영구히 올릴 수 없다**(Google에 소유권 증빙 후 키 재설정 요청 필요). 분실·유출 금지.
- **이 키스토어는 PKCS12 형식이고, Key Password는 별도로 존재하지 않는다 — Store Password와 동일하게 쓴다(2026-12-22 확인).** `keytool -keypasswd`로 키 비밀번호만 따로 바꾸려 하면 `-storetype이 PKCS12인 경우 -keypasswd 명령은 지원하지 않습니다` 에러가 난다(PKCS12는 애초에 키별 비밀번호를 분리 저장 못 함). 과거에 기록돼 있던 "Key Password"는 실제로 쓰이지 않는 값이었다 — `keystore.properties`의 `keyPassword`는 `storePassword`와 같은 값을 넣으면 된다.
- `mobile/android/app/build.gradle`이 `keystore.properties` 파일 존재 여부로 release 서명 설정을 자동 분기한다(아래 "서명 설정 재구성" 코드 참고). 파일이 없거나 이 분기 코드 자체가 없으면 `debug.keystore`로 서명되며, 그 경우 Play 업로드는 거부된다(디버그 서명 금지) — **`BUILD SUCCESSFUL`이 떠도 조용히 debug 서명됐을 수 있으니 빌드 후 반드시 서명 확인(아래)한다.**

## 서명 설정 재구성 (android/ 새로 만들 때마다)

`expo prebuild`가 만드는 기본 `mobile/android/app/build.gradle`의 `signingConfigs`/`buildTypes.release`를 아래처럼 바꾼다(`android { ... }` 블록 안, `defaultConfig` 다음):

```groovy
signingConfigs {
    debug {
        storeFile file('debug.keystore')
        storePassword 'android'
        keyAlias 'androiddebugkey'
        keyPassword 'android'
    }
    // keystore.properties는 android/ 루트(app/ 안이 아님)에 둔다. project.file(...)는 app/
    // 모듈 기준으로 풀리므로 rootProject.file(...)을 써야 한다 — 안 그러면 조용히 못 찾고
    // debug 서명으로 빠진다.
    if (rootProject.file('keystore.properties').exists()) {
        def releaseProps = new Properties()
        // storeFile 경로에 한글(예: E:\창훈\...)이 섞여 있어, 기본 ISO-8859-1 디코딩으로
        // 읽으면 깨진다 — UTF-8 Reader로 읽어야 한다.
        releaseProps.load(new InputStreamReader(new FileInputStream(rootProject.file('keystore.properties')), 'UTF-8'))
        release {
            storeFile new File(releaseProps['storeFile'])
            storePassword releaseProps['storePassword']
            keyAlias releaseProps['keyAlias']
            keyPassword releaseProps['keyPassword']
        }
    }
}
buildTypes {
    debug {
        signingConfig signingConfigs.debug
    }
    release {
        signingConfig rootProject.file('keystore.properties').exists() ? signingConfigs.release : signingConfigs.debug
        // ... 기존 shrinkResources/minifyEnabled/proguardFiles 등은 그대로 둔다
    }
}
```

`mobile/android/keystore.properties`는 **슬래시만 쓴다**(백슬래시는 .properties 이스케이프 규칙 때문에 셸 echo와 겹쳐 깨지기 쉽다 — 실제로 2026-12-22에 `\`가 이중으로 escape 처리되며 경로가 통째로 깨진 적 있음):

```properties
storeFile=E:/창훈/FireWatch-release-keystore/firewatch-release.keystore
storePassword=<Store Password와 동일>
keyAlias=<Alias>
keyPassword=<Store Password와 동일 — 위 "서명 키" 항목 참고>
```

## 빌드 후 검증

매번 이걸로 release 인증서로 서명됐는지 확인한다(디버그 서명이면 `CN=Android Debug`가 나온다):
```bash
jarsigner -verify -verbose:summary mobile/android/app/build/outputs/bundle/release/app-release.aab
```
`CN=FireWatch`가 나와야 하고, `keytool -printcert -jarfile <aab>`의 SHA256 지문이 `release-keystore-passwords.txt`에 적힌 값과 일치하는지도 대조한다.

## 문제 해결 — `bundleRelease`가 이상하게 실패할 때

2026-10-28에 `bundleRelease`가 연속 4번 실패했다(OOM처럼 보이는 네이티브 크래시 → ninja 크래시 → 명시적 "디스크 공간이 부족합니다"). 근본 원인은 전부 **C 드라이브가 거의 꽉 찬 것**(한 자리 GB대)이었다 — 프로젝트는 E 드라이브에 있어도 Gradle 캐시(`C:\Users\<user>\.gradle`, 수 GB)와 Windows 임시 폴더(`%TEMP%`, 패키징 단계의 스크래치 공간)는 기본적으로 C 드라이브를 쓴다. 증상이 매번 다르게 나타나(OOM/네이티브 크래시/디스크 공간 부족) 처음엔 원인을 특정하기 어려웠다.

**해결**: 이 한 번의 빌드에만 적용되는 환경변수로 캐시·임시 폴더를 여유 있는 드라이브로 돌린다(시스템 전역 설정은 안 건드림):
```bash
export GRADLE_USER_HOME="E:/gradle-home"
export TEMP="E:\\winotemp"
export TMP="E:\\winotemp"
cd mobile/android && ./gradlew bundleRelease --no-daemon
```
`GRADLE_USER_HOME`만 돌려서는 부족했다 — 패키징 단계(`:app:packageReleaseBundle`)가 Gradle 캐시가 아니라 Java/Windows 임시 디렉터리를 쓰기 때문에 `TEMP`/`TMP`까지 같이 돌려야 실제로 해결됐다.

C 드라이브 공간 자체를 정리하거나, `GRADLE_USER_HOME`/`TEMP`를 시스템 환경변수로 영구 설정해두면 매번 이 변수를 안 줘도 된다.

## 참고

- 과거 버전(1.0.1~1.0.12)은 `debug.keystore`로 서명되어 GitHub 직접 배포만 가능했고 Play 제출은 불가능했다. 2026-10-15 release 키 신규 발급 후 Play 제출 가능해짐.
- Play 앱 서명(Play App Signing) 사용 시 실제 배포 인증서는 업로드 키와 다를 수 있다 — Google 로그인(OAuth)·Firebase(FCM)에 등록해야 하는 지문은 Play Console의 설정 > 앱 무결성 > 앱 서명 메뉴에서 확인한다.
