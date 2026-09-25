---
title: "날씨"
description: "지역 날씨 이미지를 조회해 전송합니다."
yettttieDescription: "궁금한 지역을 알려주세요. 제가 날씨 이미지를 찾아서 보내드릴게요."
badges: ["불안정"]
category: "utility"
aliases: ["!날씨"]
unavailableAliases: []
---

# 날씨

<ToneCopy>

지역 날씨 이미지를 조회해 전송합니다.

<template #yettttie>

궁금한 지역을 알려주세요. 제가 날씨 이미지를 찾아서 보내드릴게요.

눈 소식이 있으면 저도 살짝 신나요. 그래도 빙판길은 조심해요!

</template>
</ToneCopy>

## 입력 방법

```text
!날씨
!날씨 <지역>
```

## 입력값

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `location` | 선택 | 지역명. 생략하면 전국 |

## 사용 예시

<ToneCopy>

부산 날씨 이미지를 요청합니다.

<template #yettttie>

부산 날씨 이미지를 보여드릴게요.

</template>
</ToneCopy>

```text
!날씨 부산
```

<ToneCopy>

전국 날씨를 요청합니다.

<template #yettttie>

전국 날씨를 보여드릴게요.

</template>
</ToneCopy>

```text
!날씨
```

## 명령어와 별칭

`!날씨`

## 알아두기

<ToneCopy>

- `!날씨`로 시작하는 메시지를 사용합니다. 지역을 생략하면 전국 날씨를 조회합니다.
- 같은 사용자와 채팅방에서는 10초에 3회까지 사용할 수 있습니다.
- 검색 결과가 없으면 안내 메시지를 보냅니다.


<template #yettttie>

- `!날씨`로 시작하는 메시지를 사용해요. 지역을 생략하면 전국 날씨를 찾아드릴게요.
- 같은 사용자와 채팅방에서는 10초에 3회까지 사용할 수 있어요.
- 검색 결과가 없으면 안내 메시지를 보내드려요.


</template>
</ToneCopy>