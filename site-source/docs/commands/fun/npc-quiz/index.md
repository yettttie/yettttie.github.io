---
title: "NPC 퀴즈"
description: "NPC 이미지를 보고 이름을 맞히는 퀴즈입니다."
yettttieDescription: "제가 보여드리는 NPC가 누구인지 맞혀보세요!"
badges: ["문의 필요"]
category: "fun"
aliases: ["/엔피시","/엔퀴즈","/ㅇㅋㅈ"]
unavailableAliases: []
---

# NPC 퀴즈

<ToneCopy>

NPC 이미지를 보고 이름을 맞히는 퀴즈입니다.

<template #yettttie>

제가 보여드리는 NPC가 누구인지 맞혀보세요!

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
| `guess` | 선택 | NPC 이름 |
| `subcommand` | 선택 | `힌트`·`ㅎㅌ`·`상태`·`현황`·`초기화`·`도움말`·`help`·`도움` |

## 사용 예시

<ToneCopy>

NPC 퀴즈를 시작합니다.

<template #yettttie>

NPC 퀴즈를 시작해요.

</template>
</ToneCopy>

```text
/엔피시
```

<ToneCopy>

초성 힌트를 요청합니다.

<template #yettttie>

초성 힌트가 필요하면 저를 불러주세요.

</template>
</ToneCopy>

```text
/엔퀴즈 힌트
```

## 명령어와 별칭

`/엔피시` · `/엔퀴즈` · `/ㅇㅋㅈ`

## 알아두기

<ToneCopy>

- 명령어만 입력하면 시작하고, 뒤에 답이나 `힌트`·`상태`·`초기화`·`도움말`을 입력할 수 있습니다.
- 허용된 채팅방에서만 시작할 수 있습니다.
- 방마다 하나의 게임이 진행되며 30초간 활동이 없으면 만료됩니다.
- 초기화는 게임을 시작한 사람만 할 수 있습니다.


<template #yettttie>

- 명령어만 입력하면 시작하고, 뒤에 답이나 `힌트`·`상태`·`초기화`·`도움말`을 입력할 수 있어요.
- 허용된 채팅방에서만 시작할 수 있어요.
- 방마다 하나의 게임이 진행되며 30초간 활동이 없으면 만료돼요.
- 초기화는 게임을 시작한 사람만 할 수 있어요.


</template>
</ToneCopy>