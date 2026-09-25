---
title: "레벨 진행률"
description: "현재 경험치와 목표 레벨까지의 잔여량·전체 진행률을 함께 표시합니다."
yettttieDescription: "목표 레벨까지 얼마나 남았는지 제가 알려드릴게요. 현재 경험치, 남은 양과 전체 진행률을 함께 보여드려요."
category: "character"
aliases: ["/레벨"]
unavailableAliases: []
---

# 레벨 진행률

<ToneCopy>

현재 경험치와 목표 레벨까지의 잔여량·전체 진행률을 함께 표시합니다.

<template #yettttie>

목표 레벨까지 얼마나 남았는지 제가 알려드릴게요. 현재 경험치, 남은 양과 전체 진행률을 함께 보여드려요.

</template>
</ToneCopy>

## 입력 방법

```text
/레벨 <닉네임> [목표레벨]
```

## 입력값

<ToneCopy>

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `닉네임` | 필수 | 직접 입력해야 합니다. |
| `목표레벨` | 선택 | 현재 레벨 이상 300 이하의 숫자. |

<template #yettttie>

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `닉네임` | 필수 | 직접 입력해주셔야 해요. |
| `목표레벨` | 선택 | 현재 레벨 이상 300 이하의 숫자. |

</template>
</ToneCopy>

## 사용 예시

<ToneCopy>

주요 목표까지 잔여량과 진행률을 표시합니다.

<template #yettttie>

주요 목표까지 잔여량과 진행률을 보여드려요.

</template>
</ToneCopy>

```text
/레벨 예티봇
```

<ToneCopy>

280 목표를 추가합니다.

<template #yettttie>

280 목표를 추가해요.

</template>
</ToneCopy>

```text
/레벨 예티봇 280
```

## 명령어와 별칭

`/레벨`

## 알아두기

<ToneCopy>

- 목표가 없으면 250·275·300 목표를 표시합니다.
- 레벨 300이면 레벨만 표시합니다.


<template #yettttie>

- 목표가 없으면 250·275·300 목표를 보여드려요.
- 레벨 300이면 레벨만 보여드려요.


</template>
</ToneCopy>