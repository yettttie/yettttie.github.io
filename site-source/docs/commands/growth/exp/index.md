---
title: "레벨업 경험치"
description: "시작 레벨부터 목표 레벨까지 필요한 누적 경험치를 계산합니다."
yettttieDescription: "시작 레벨과 목표 레벨을 알려주세요. 그 사이에 필요한 누적 경험치를 제가 계산해드릴게요."
category: "growth"
aliases: ["!경험치"]
unavailableAliases: []
---

# 레벨업 경험치

<ToneCopy>

시작 레벨부터 목표 레벨까지 필요한 누적 경험치를 계산합니다.

<template #yettttie>

시작 레벨과 목표 레벨을 알려주세요. 그 사이에 필요한 누적 경험치를 제가 계산해드릴게요.

</template>
</ToneCopy>

## 입력 방법

```text
!경험치 {시작레벨} [목표레벨]
```

## 입력값

<ToneCopy>

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `시작레벨` | 필수 | 1 이상 레벨입니다. |
| `목표레벨` | 선택 | 생략하면 `시작레벨+1`이며, 서비스가 300 이하인지 검사합니다. |

<template #yettttie>

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `시작레벨` | 필수 | 1 이상 레벨이에요. |
| `목표레벨` | 선택 | 생략하면 `시작레벨+1`이며, 서비스가 300 이하인지 확인해요. |

</template>
</ToneCopy>

## 사용 예시

<ToneCopy>

200레벨에서 250레벨까지 필요한 경험치를 계산합니다.

<template #yettttie>

200레벨에서 250레벨까지 필요한 경험치를 계산해드릴게요.

</template>
</ToneCopy>

```text
!경험치 200 250
```

<ToneCopy>

280레벨에서 다음 레벨까지 필요한 경험치를 계산합니다.

<template #yettttie>

280레벨에서 다음 레벨까지 필요한 경험치를 계산해드릴게요.

</template>
</ToneCopy>

```text
!경험치 280
```

## 명령어와 별칭

`!경험치`

## 알아두기

<ToneCopy>

- 시작레벨이 목표레벨보다 크면 형식 오류를 반환합니다.


<template #yettttie>

- 시작레벨이 목표레벨보다 크면 형식 오류를 알려드려요.


</template>
</ToneCopy>