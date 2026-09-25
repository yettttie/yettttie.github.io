---
title: "수식 계산기"
description: "사칙연산과 지수·비트 연산, 괄호, 로그, 상수를 계산합니다."
yettttieDescription: "계산할 수식을 저에게 맡겨주세요. 사칙연산, 지수·비트 연산, 괄호, 로그와 상수를 계산해드릴게요."
category: "utility"
aliases: ["/c"]
unavailableAliases: []
---

# 수식 계산기

<ToneCopy>

사칙연산과 지수·비트 연산, 괄호, 로그, 상수를 계산합니다.

<template #yettttie>

계산할 수식을 저에게 맡겨주세요. 사칙연산, 지수·비트 연산, 괄호, 로그와 상수를 계산해드릴게요.

</template>
</ToneCopy>

## 입력 방법

```text
/c {수식}
```

## 입력값

<ToneCopy>

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `수식` | 필수 | `+`, `-`, `*`, `/`, `^`, `%`, `!`, `<<`, `>>`, 괄호, `log`, `ln`, `e`, `pi`, `PI`를 사용할 수 있습니다. |

<template #yettttie>

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `수식` | 필수 | `+`, `-`, `*`, `/`, `^`, `%`, `!`, `<<`, `>>`, 괄호, `log`, `ln`, `e`, `pi`, `PI`를 사용할 수 있어요. |

</template>
</ToneCopy>

## 사용 예시

<ToneCopy>

곱셈 우선순위를 적용해 수식을 계산합니다.

<template #yettttie>

곱셈 우선순위를 적용해 수식을 계산해드릴게요.

</template>
</ToneCopy>

```text
/c 1+2*3
```

<ToneCopy>

상용로그와 `pi` 상수를 포함한 수식을 계산합니다.

<template #yettttie>

상용로그와 `pi` 상수를 포함한 수식을 계산해드릴게요.

</template>
</ToneCopy>

```text
/c log100+pi
```

## 명령어와 별칭

`/c`

## 알아두기

<ToneCopy>

- `/c` 뒤에는 공백이 필요합니다.
- 지원하지 않는 문자나 연산자는 계산에서 제외될 수 있습니다.


<template #yettttie>

- `/c` 뒤에는 공백이 필요해요.
- 지원하지 않는 문자나 연산자는 계산에서 제외될 수 있어요.


</template>
</ToneCopy>