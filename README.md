# melting-snowman ☃️

Claude 데스크톱·모바일 앱의 대화 배경을 크리스마스 겨울밤으로 바꾸는 mod예요.
별이 반짝이고 눈이 천천히 내리는 밤하늘, 전구 달린 트리, 불 켜진 오두막 옆에 눈사람이 서 있어요.

주간 사용량(7일 한도)이 오를수록 눈사람이 녹아요. 몸이 납작해지고 기울고, 웅덩이가 커지다가
다 쓰면 모자와 당근, 목도리만 남아요. 25%, 50%, 75%, 100%를 넘을 때마다 알림이 떠요.
구독 요금제가 아니라서 주간 한도 정보가 없으면 눈사람은 그대로 있어요. 터미널에는 배경이 그려지지 않아요.

## 설치

`<owner>`는 이 저장소가 있는 GitHub 계정 이름으로 바꿔 주세요.

터미널 세션의 프롬프트에서:

```
/plugin install melting-snowman --marketplace <owner>/melting-snowman
```

셸에서:

```bash
claude plugin install melting-snowman --marketplace <owner>/melting-snowman
```

데스크톱 앱에서 `/plugin`이 안 되면: 프롬프트 옆 + → Plugins → Add marketplace에 `<owner>/melting-snowman` 입력 → Add plugin.

비공개 저장소라면 이 저장소를 읽을 수 있는 GitHub 계정이 있고, 그 컴퓨터에 github.com용 git 인증(SSH 키, 또는 `gh auth login` 후 `gh auth setup-git`)이 있어야 설치돼요.
