---
title: "심볼 세금 조회"
description: "캐릭터의 심볼과 포스, 밀린 세금, 납부액, 풀강 비용을 넥슨 Open API로 조회합니다."
yettttieDescription: "제가 넥슨 Open API에서 캐릭터의 심볼과 포스를 찾아드릴게요. 밀린 세금, 납부액과 풀강 비용도 함께 보여드려요."
category: "character"
aliases: ["!포스","!ㅍㅅ","!vt","/심볼","/ㅅㅂ","/tq","!세금","!tr"]
unavailableAliases: []
---

# 심볼 세금 조회

<ToneCopy>

캐릭터의 심볼과 포스, 밀린 세금, 납부액, 풀강 비용을 넥슨 Open API로 조회합니다.

<template #yettttie>

제가 넥슨 Open API에서 캐릭터의 심볼과 포스를 찾아드릴게요. 밀린 세금, 납부액과 풀강 비용도 함께 보여드려요.

</template>
</ToneCopy>

## 입력 방법

```text
!포스 [캐릭터명]
```

## 입력값

<ToneCopy>

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `캐릭터명` | 선택 | 선택 입력입니다. 생략하면 현재 사용자와 채팅방에 등록된 캐릭터를 사용합니다. |

<template #yettttie>

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `캐릭터명` | 선택 | 선택 입력이에요. 생략하면 현재 사용자와 채팅방에 등록된 캐릭터를 사용해요. |

</template>
</ToneCopy>

## 사용 예시

<ToneCopy>

지정한 캐릭터의 심볼 세금 정보를 조회합니다.

<template #yettttie>

지정한 캐릭터의 심볼 세금 정보를 찾아드릴게요.

</template>
</ToneCopy>

```text
!포스 나의캐릭터
```

<ToneCopy>

등록 캐릭터가 있으면 그 캐릭터를 사용해 조회합니다.

<template #yettttie>

등록 캐릭터가 있으면 그 캐릭터를 사용해 찾아드릴게요.

</template>
</ToneCopy>

```text
!포스
```

## 명령어와 별칭

`!포스` · `!ㅍㅅ` · `!vt` · `/심볼` · `/ㅅㅂ` · `/tq` · `!세금` · `!tr`

## 알아두기

<ToneCopy>

- 캐릭터명을 생략할 때는 사용자·채팅방 등록 캐릭터가 필요합니다.
- 넥슨 Open API 조회가 실패하면 API 오류 메시지를 반환할 수 있습니다.


<template #yettttie>

- 캐릭터명을 생략할 때는 사용자·채팅방 등록 캐릭터가 필요해요.
- 넥슨 Open API 조회가 실패하면 API 오류 메시지를 반환할 수 있어요.


</template>
</ToneCopy>