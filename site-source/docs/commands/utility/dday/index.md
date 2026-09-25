---
title: "D-day 관리"
description: "방 단위로 미래 날짜 D-day를 등록·조회·삭제합니다."
yettttieDescription: "기억해둘 날짜가 있나요? 제가 채팅방별로 앞으로 다가올 D-day를 등록하고, 찾아드리고, 지워드릴게요."
category: "utility"
aliases: ["!디데이","!dday","!ㄷㄷㅇ"]
unavailableAliases: []
---

# D-day 관리

<ToneCopy>

방 단위로 미래 날짜 D-day를 등록·조회·삭제합니다.

<template #yettttie>

기억해둘 날짜가 있나요? 제가 채팅방별로 앞으로 다가올 D-day를 등록하고, 찾아드리고, 지워드릴게요.

</template>
</ToneCopy>

## 입력 방법

```text
!디데이
!디데이 등록 <이름> <날짜>
!디데이 삭제 <이름>
!디데이 리스트
!디데이 <이름>
```

## 입력값

| 입력값 | 필수 여부 | 설명 |
| --- | --- | --- |
| `subcommand` | 선택 | `등록`, `삭제`, `리스트`/`list` 또는 조회 이름 |
| `name` | 선택 | D-day 이름. 공백은 `_`로 대체 가능, 최대 20자 |
| `date` | 선택 | 오늘 이후 날짜(예: `2026.12.31`, `26-12-31`, `2026/12/31`) |

## 사용 예시

<ToneCopy>

미래 날짜를 등록하거나 같은 이름을 갱신합니다.

<template #yettttie>

미래 날짜를 등록하거나 같은 이름을 갱신해요.

</template>
</ToneCopy>

```text
!dday 등록 여행 2026.12.31
```

<ToneCopy>

현재 방의 D-day 목록을 봅니다.

<template #yettttie>

현재 방의 D-day 목록을 볼 수 있어요.

</template>
</ToneCopy>

```text
!디데이 리스트
```

<ToneCopy>

이름으로 남은 시간을 조회합니다.

<template #yettttie>

이름으로 남은 시간을 찾아드릴게요.

</template>
</ToneCopy>

```text
!dday 여행
```

## 명령어와 별칭

`!디데이` · `!dday` · `!ㄷㄷㅇ`

## 알아두기

<ToneCopy>

- 명령어로 시작하는 메시지를 사용합니다.
- D-day는 채팅방별로 저장되고 지난 날짜는 정리됩니다.
- 이름은 대소문자를 구분하지 않으며 예약어는 사용할 수 없습니다.


<template #yettttie>

- 명령어로 시작하는 메시지를 사용해요.
- D-day는 채팅방별로 저장되고 지난 날짜는 정리돼요.
- 이름은 대소문자를 구분하지 않으며 예약어는 사용할 수 없어요.


</template>
</ToneCopy>