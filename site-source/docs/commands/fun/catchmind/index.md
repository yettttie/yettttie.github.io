---
title: "캐치마인드"
description: "이미지를 보고 정답을 맞히는 방 세션 게임입니다."
yettttieDescription: "제가 보여드리는 이미지를 보고 정답을 맞혀보세요. 채팅방에서 함께하는 캐치마인드예요!"
badges: ["문의 필요"]
category: "fun"
aliases: ["/캐치마인드","/캐치","/ㅋㅊㅁㅇㄷ","/ㅋㅊ"]
unavailableAliases: []
---

# 캐치마인드

<ToneCopy>

이미지를 보고 정답을 맞히는 방 세션 게임입니다.

<template #yettttie>

제가 보여드리는 이미지를 보고 정답을 맞혀보세요. 채팅방에서 함께하는 캐치마인드예요!

</template>
</ToneCopy>

> **이용 조건** — 아래의 채팅방·게임 진행 조건과 하위 명령별 권한을 확인해주세요.

## 입력 방법

```text
<alias>
<alias> <정답>
<alias> 힌트
<alias> 상태
<alias> 초기화
<alias> 도움말
```

## 입력값

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `guess` | 선택 | 이미지 정답 |
| `subcommand` | 선택 | `힌트`·`ㅎㅌ`·`상태`·`현황`·`초기화`·`도움말`·`help`·`도움` |

## 사용 예시

<ToneCopy>

게임을 시작합니다.

<template #yettttie>

게임을 시작해요.

</template>
</ToneCopy>

```text
/캐치
```

<ToneCopy>

정답을 제출합니다.

<template #yettttie>

생각한 정답을 저에게 알려주세요.

</template>
</ToneCopy>

```text
/캐치 사과
```

<ToneCopy>

초성 힌트를 봅니다.

<template #yettttie>

제가 초성 힌트를 보여드릴게요.

</template>
</ToneCopy>

```text
/캐치 힌트
```

## 명령어와 별칭

`/캐치마인드` · `/캐치` · `/ㅋㅊㅁㅇㄷ` · `/ㅋㅊ`

## 알아두기

<ToneCopy>

- 명령어로 시작하는 메시지로 게임을 시작하거나 답을 제출합니다.
- 허용된 채팅방에서만 시작할 수 있습니다.
- 방마다 하나의 게임이 진행되며 3분간 활동이 없으면 만료됩니다.
- 초기화는 게임을 시작한 사람만 할 수 있습니다.


<template #yettttie>

- 명령어로 시작하는 메시지로 게임을 시작하거나 답을 제출해주세요.
- 허용된 채팅방에서만 시작할 수 있어요.
- 방마다 하나의 게임이 진행되며 3분간 활동이 없으면 만료돼요.
- 초기화는 게임을 시작한 사람만 할 수 있어요.


</template>
</ToneCopy>