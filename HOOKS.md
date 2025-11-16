# Claude Code Hooks 가이드

## 사용 가능한 Hook 이벤트

Claude Code는 다양한 이벤트 시점에 실행되는 Hook을 제공합니다. 각 Hook의 웹/CLI 지원 여부는 다음과 같습니다:

| Hook 이벤트 | 설명 | 웹 지원 | CLI 지원 |
|------------|------|---------|----------|
| **SessionStart** | 세션 시작 시 실행 (환경 설정, 의존성 설치 등) | ✓ | ✓ |
| **UserPromptSubmit** | 사용자 프롬프트 제출 시 실행 (프롬프트 검증, 로깅 등) | ○ CLI 권장 | ✓ |
| **PreToolUse** | 도구 실행 전 실행 (권한 확인, 차단 등) | ○ CLI 권장 | ✓ |
| **PostToolUse** | 도구 실행 후 실행 (자동 포맷팅, 테스트 실행 등) | ✓ | ✓ |
| **Stop** | 응답 완료 시 실행 (알림, 커밋 등) | ✗ | ✓ |
| **PreCompact** | 대화 압축 전 실행 (백업 등) | ○ CLI 권장 | ✓ |

## 설정 파일 구조

Hooks는 `.claude/settings.json` 파일에서 설정합니다:

```json
{
  "hooks": {
    "SessionStart": [{
      "hooks": [{
        "type": "command",
        "command": "npm install && echo 'Dependencies installed'"
      }]
    }],
    "PostToolUse": [{
      "matcher": "Edit|Write",
      "hooks": [{
        "type": "command",
        "command": "if [[ $TOOL_OUTPUT_PATH =~ \\.ts$ ]]; then npx prettier --write \"$TOOL_OUTPUT_PATH\"; fi"
      }]
    }]
  }
}
```

## Hook 사용 예제

### 1. TypeScript 자동 포맷팅 (웹/CLI 공통)

파일 편집 후 자동으로 Prettier를 실행합니다:

```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Edit|Write",
      "hooks": [{
        "type": "command",
        "command": "if [[ $TOOL_OUTPUT_PATH =~ \\.ts$ ]]; then npx prettier --write \"$TOOL_OUTPUT_PATH\"; fi"
      }]
    }]
  }
}
```

### 2. 자동 의존성 설치 (웹/CLI 공통)

세션 시작 시 자동으로 의존성을 설치합니다:

```json
{
  "hooks": {
    "SessionStart": [{
      "matcher": "startup",
      "hooks": [{
        "type": "command",
        "command": "npm install && pip install -r requirements.txt"
      }]
    }]
  }
}
```

### 3. Git 자동 커밋 (CLI 권장)

세션 종료 시 자동으로 변경사항을 커밋합니다:

```json
{
  "hooks": {
    "Stop": [{
      "hooks": [{
        "type": "command",
        "command": "git add -A && git commit -m 'Auto-commit: Claude Code session completed' || true"
      }]
    }]
  }
}
```

### 4. 웹/CLI 환경 분기 처리

환경에 따라 다른 명령을 실행합니다:

```json
{
  "hooks": {
    "SessionStart": [{
      "matcher": "startup",
      "hooks": [{
        "type": "command",
        "command": "if [ \"$CLAUDE_CODE_REMOTE\" = \"true\" ]; then echo 'Web environment'; npm install; else echo 'CLI environment'; npm install; fi"
      }]
    }]
  }
}
```

## 환경 변수

Hook에서 사용 가능한 환경 변수:

- `$CLAUDE_CODE_REMOTE`: 웹 환경에서 `"true"`, CLI에서는 설정되지 않음
- `$TOOL_OUTPUT_PATH`: `PostToolUse`에서 도구가 작업한 파일 경로

## 권장사항

1. **웹 환경**에서는 `SessionStart`와 `PostToolUse` Hook 사용을 권장합니다
2. **CLI 환경**에서는 모든 Hook을 사용할 수 있습니다
3. 환경 분기가 필요한 경우 `$CLAUDE_CODE_REMOTE` 변수를 활용하세요
4. 실패해도 괜찮은 명령은 `|| true`를 추가하여 오류를 무시하세요

## 참고

출처: [갓대희의 작은공간](https://goddaehee.tistory.com/412)
