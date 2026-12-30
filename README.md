# json-layer-why — 설정값이 어느 파일에서 왔는지 찾기

## 한 줄 요약
설정 파일이 여러 겹일 때 **지금 쓰이는 설정값이 몇 번째 파일에서 왔는지**, 값은 보여 주지 않고 위치만 알려 주는 명령줄 도구입니다.

## 핵심 기능
- `json-layer-why <키> <기본.json> [덮어쓰기.json ...]` — 뒤에 오는 파일이 이기는 규칙으로, 어느 파일이 그 키를 정의했는지 알려 줍니다.
- 결과는 `{"winner": 2, "definedIn": [1, 2]}`처럼 1부터 세는 파일 번호로만 답합니다. 값·키·파일 이름은 출력하지 않습니다.
- `null`도 "값을 정했다"로 셉니다.
- `--keys-file keys.json`으로 최대 64개 키를 한 번에 확인합니다(파일은 한 번씩만 읽음).
- 최대 16개 파일, 파일당 256 KiB 제한. 의존성 0개.

## 사용법
1. Node.js 22 이상을 준비합니다.
2. GitHub 릴리스 v0.1.0 ZIP 안의 패키지를 설치합니다.

```sh
npm install --offline --ignore-scripts ./json-layer-why-0.1.0.tgz
```

3. 실행합니다.

```sh
npx --no-install json-layer-why timeout defaults.json local.json
```

## 현재 상태
- **GitHub 릴리스만 있음:** v0.1.0 ZIP(`json-layer-why-0.1.0-local.zip`)으로 배포됩니다. npm에는 아직 게시되지 않았습니다(2026-12-30 확인).
- 무료·MIT. 마지막 코드 커밋 2026-11-26.
- 주의: 맨 바깥(최상위) 키만 봅니다. 중첩 병합이나 앱이 파일 순서를 정하는 방식까지 확인하지는 않습니다.

## 더 보기
- [CHANGELOG.md](CHANGELOG.md) · [SECURITY.md](SECURITY.md)
