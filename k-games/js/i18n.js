/* K-전통놀이 아케이드 — i18n (KO / EN) */
(function (global) {
  'use strict';

  var DICT = {
    ko: {
      'app.title': 'K-전통놀이 아케이드',
      'app.sub': '온 가족이 함께, 폰으로 즐기는 우리 놀이',
      'app.docTitle': 'K-전통놀이 아케이드 | 윷놀이 · 딱지 · 공기 · 제기',
      'common.notReady': '준비 중이에요',
      'common.startFail': '게임을 시작하지 못했어요',
      'common.back': '뒤로',
      'common.close': '닫기',
      'common.cancel': '취소',
      'common.ok': '확인',
      'common.start': '시작',
      'common.next': '다음',
      'common.again': '한 번 더',
      'common.lobby': '로비',
      'common.rules': '규칙',
      'common.quit': '그만할까요?',
      'common.quitDesc': '지금 나가면 진행 상황이 사라져요.',
      'common.quitYes': '나가기',
      'common.quitNo': '계속하기',
      'common.ranking': '순위',
      'common.winner': '우승',
      'common.loser': '꼴찌',
      'common.score': '점수',
      'common.turn': '차례',
      'common.round': '라운드',
      'common.you': '나',
      'common.ai': 'AI',
      'common.tap': '탭',
      'common.done': '완료',
      'common.pts': '점',
      'common.go': '출발',
      'common.finish': '완주',
      'common.turnOf': '{name} 차례',
      'common.yourTurn': '내 차례예요',
      'common.pressStart': '아래 버튼을 눌러 시작하세요',

      'lobby.kicker': '설치 없이, 링크만 열면 바로',
      'lobby.hero1': 'K-전통놀이',
      'lobby.hero2': '아케이드',
      'lobby.lead': '윷놀이부터 제기차기까지 — 폰 하나로 1~4명이 함께 즐겨요.\n꼴찌에게는 벌칙 미션이 기다립니다.',
      'lobby.players': '함께하는 사람',
      'lobby.playersSub': '1~4명, 폰 하나로',
      'lobby.changePlayers': '인원·이름 바꾸기',
      'lobby.pickGame': '오늘은 뭘 할까요?',
      'lobby.pickGameSub': '놀이를 고르면 인원과 이름을 정하고 바로 시작해요.',
      'lobby.how': '이렇게 즐겨요',
      'lobby.how1': '인원과 이름 정하기',
      'lobby.how2': '놀이 고르고 한 판',
      'lobby.how3': '꼴찌는 벌칙 미션',
      'lobby.storeTitle': '준비 중인 것들',
      'lobby.storeSub': '놀이를 더 오래 즐기는 방법',
      'lobby.ebook': '전자책 · 72쪽 전통놀이 실내가이드',
      'lobby.ebookDesc': '규칙·도안·실내 놀이 72쪽. 비 오는 날, 학부모 모임, 교실에 딱 맞춰 만들고 있어요.',
      'lobby.kit': '실물 놀이세트',
      'lobby.kitDesc': '윷가락·딱지·공기·제기 한 상자. 아이 손에 바로 쥐여 주는 구성으로 준비 중입니다.',
      'lobby.ad': '광고·제휴 자리',
      'lobby.adDesc': '아이들 놀이와 어울리는 제안을 받을 자리입니다. 링크는 준비되는 대로 열어 둘게요.',
      'lobby.soon': '준비 중',
      'lobby.foot': 'K-전통놀이 아케이드 · 윷놀이 · 딱지치기 · 공기놀이 · 제기차기',
      'lobby.foot2': '링크만 열면 바로, 설치 없이 즐기는 우리 놀이.',

      'setup.title': '누가 함께 하나요?',
      'setup.sub': '1명이면 AI와 겨뤄요. 2~4명이면 한 폰으로 번갈아 즐겨요.',
      'setup.count': '인원',
      'setup.one': '혼자',
      'setup.oneSub': 'AI 대결',
      'setup.two': '2명',
      'setup.three': '3명',
      'setup.four': '4명',
      'setup.namePh': '이름을 적어 주세요',
      'setup.quick': '빠른 윷놀이',
      'setup.quickDesc': '말 4개 대신 2개로 짧게 한 판',
      'setup.start': '시작하기',
      'setup.default25': '말 {n}개씩',

      'yut.name': '윷놀이',
      'yut.desc': '29칸 윷판, 모서리 지름길과 잡기까지. 말 4개로 먼저 완주!',
      'yut.tag1': '1~4인',
      'yut.tag2': '정식 룰',
      'yut.throw': '윷 던지기',
      'yut.throwing': '윷이 구르는 중…',
      'yut.do': '도',
      'yut.gae': '개',
      'yut.geol': '걸',
      'yut.yut': '윷',
      'yut.mo': '모',
      'yut.backdo': '빽도',
      'yut.extra': '한 번 더!',
      'yut.choose': '움직일 말을 골라 주세요',
      'yut.noMove': '{name}, 움직일 말이 없어요. 차례를 넘겨요.',
      'yut.capture': '{by}이(가) {name}의 말을 잡았다!',
      'yut.stack': '내 말을 업었다! 같이 달려요.',
      'yut.finishOne': '{name} 말이 완주!',
      'yut.shortcutQ': '모서리에 섰어요. 지름길로 갈까요?',
      'yut.shortcut': '지름길',
      'yut.shortcutSub': '대각선으로 6칸',
      'yut.outer': '바깥길',
      'yut.outerSub': '한 바퀴 돌아 10칸',
      'yut.centerQ': '중앙에 도착! 어느 쪽으로 갈까요?',
      'yut.dirTL': '왼쪽 위 모서리 쪽',
      'yut.dirBR': '오른쪽 아래 모서리 쪽',
      'yut.dirTR': '오른쪽 위 모서리 쪽',
      'yut.dirBL': '왼쪽 아래(출발) 쪽',
      'yut.piecesLeft': '남은 말 {n}',
      'yut.aiThinking': 'AI가 말을 고르는 중…',
      'yut.legend': '윷 확률 · 도 3/16 · 개 6/16 · 걸 4/16 · 윷 1/16 · 모 1/16 · 빽도 1/16',
      'yut.turnHint': '윷을 던져 주세요',
      'yut.moveHint': '말을 탭하면 그 말이 이동해요',
      'yut.board': '윷판',
      'yut.start': '출발점',
      'yut.stacked': '겹',
      'yut.captureShort': '잡기!',
      'yut.stackShort': '업기!',
      'yut.home': '{n}/{total} 완주',
      'yut.pieceOne': '말',
      'yut.rules': [
        '윷가락 4개를 던져 나온 결과만큼 말을 옮겨요. 도 1칸, 개 2칸, 걸 3칸, 윷 4칸, 모 5칸, 빽도는 1칸 뒤로.',
        '윷이나 모가 나오거나, 상대 말을 잡으면 한 번 더 던져요.',
        '모서리(오른쪽 아래·오른쪽 위)에 정확히 멈추면 대각선 지름길을 고를 수 있어요. 중앙에 서면 네 방향 중 하나로 나갈 수 있어요.',
        '상대 말이 있는 칸에 도착하면 그 말을 잡아 출발점으로 돌려보내요. 내 말이 있는 칸에 도착하면 업어서 함께 움직여요.',
        '말 4개(빠른 모드는 2개)를 모두 출발점으로 돌려보내면 완주. 먼저 다 넣은 사람이 우승이에요.'
      ],
      'yut.ruleNote': '업힌 말은 하나로 움직이고, 잡히면 함께 출발점으로 돌아가요.',

      'ddakji.name': '딱지치기',
      'ddakji.desc': '힘을 모아 내려치고, 타이밍에 맞춰 뒤집어요. 세 번의 기회!',
      'ddakji.tag1': '1~4인',
      'ddakji.tag2': '타이밍',
      'ddakji.rules': [
        '내 차례가 되면 화면을 꾹 눌러 힘을 모아요. 손을 떼는 순간 힘이 정해져요.',
        '이어서 빨간 선이 초록 구간을 지나갈 때 탭! 정확도가 높을수록 잘 뒤집혀요.',
        '힘 45 이상 + 정확도 50 이상이면 뒤집기 성공. 정확도 85 이상은 힘이 조금 약해도 성공!',
        '한 사람당 3번의 기회. 뒤집은 딱지 수가 가장 많은 사람이 우승, 가장 적은 사람이 꼴찌예요.'
      ],
      'ddakji.ruleNote': '힘이 세면 선이 빨라져요. 힘과 타이밍의 줄다리기!',
      'ddakji.charge': '화면을 꾹 눌러 힘을 모으세요',
      'ddakji.charging': '힘 모으는 중… 손을 떼면 정해져요',
      'ddakji.strike': '빨간 선이 초록 구간에 올 때 탭!',
      'ddakji.power': '힘',
      'ddakji.accuracy': '정확도',
      'ddakji.attempt': '{i}번째 시도',
      'ddakji.roundInfo': '{r}라운드',
      'ddakji.tries': '{n}번의 기회',
      'ddakji.flipped': '뒤집었다!',
      'ddakji.notFlipped': '아직 안 뒤집혔어요',
      'ddakji.perfect': '완벽한 한 방!',
      'ddakji.good': '좋아요!',
      'ddakji.weak': '힘이 약했어요',
      'ddakji.off': '타이밍이 어긋났어요',
      'ddakji.tapAny': '화면을 탭',
      'ddakji.stampFront': '딱지',
      'ddakji.stampBack': '뒤',
      'ddakji.flips': '{n}개 뒤집음',
      'ddakji.myTurn': '내 차례예요 — 준비되면 탭',

      'gonggi.name': '공기놀이',
      'gonggi.desc': '1단부터 5단 꺾기까지. 떨어지기 전에 집는 손끝 타이밍.',
      'gonggi.tag1': '1~4인',
      'gonggi.tag2': '손끝',
      'gonggi.rules': [
        '돌 하나를 위로 던지고, 떨어지기 전에 바닥의 돌을 정해진 개수만큼 집어요.',
        '1단은 하나씩, 2단은 둘씩, 3단은 셋과 하나, 4단은 네 개를 한 번에 집어요.',
        '5단은 꺾기 — 손등에 올렸다가 떨어뜨려 잡아요. 초록 구간에서 탭!',
        '실수 3번이면 내 차례가 끝나요. 성공한 단계가 많을수록 점수가 높아요.'
      ],
      'gonggi.ruleNote': '단계가 올라갈수록 던진 돌이 빨리 떨어져요. 화면의 돌을 직접 탭하세요.',
      'gonggi.s1': '1단',
      'gonggi.s2': '2단',
      'gonggi.s3': '3단',
      'gonggi.s4': '4단',
      'gonggi.s5': '5단 꺾기',
      'gonggi.grab': '{n}개 집기',
      'gonggi.tossMsg': '던졌다! 떨어지기 전에 {n}개를 잡아요',
      'gonggi.tapHint': '돌을 탭해서 집어요',
      'gonggi.success': '성공!',
      'gonggi.foul': '놓쳤어요',
      'gonggi.turnEnd': '{name}, 실수 3번 — 차례 끝!',
      'gonggi.flipMsg': '손등에 올려 잡기 — 초록 구간에서 탭!',
      'gonggi.ready': '준비되면 탭',
      'gonggi.startMsg': '탭해서 첫 돌을 던져요',
      'gonggi.lives': '기회',
      'gonggi.stageClear': '{s} 성공!',

      'jegi.name': '제기차기',
      'jegi.desc': '떨어지는 제기를 타이밍에 맞춰 차올려 콤보를 쌓아요.',
      'jegi.tag1': '1~4인',
      'jegi.tag2': '리듬',
      'jegi.rules': [
        '제기가 위에서 떨어져요. 붉은 구간에 들어오면 화면을 탭해 차올려요.',
        '성공할 때마다 콤보가 1씩 올라가고, 제기가 점점 빨라지며 바람이 붙어요.',
        '제기를 놓치면 실수. 실수 3번이면 내 차례가 끝나요.',
        '최고 콤보가 가장 높은 사람이 우승, 가장 낮은 사람이 꼴찌예요.'
      ],
      'jegi.ruleNote': '제기가 붉은 구간을 지날 때가 가장 좋은 타이밍이에요.',
      'jegi.startMsg': '탭해서 제기를 던져요',
      'jegi.kickMsg': '떨어지는 제기를 탭으로 차올려요',
      'jegi.kick': '차올렸다!',
      'jegi.miss': '떨어졌어요',
      'jegi.combo': '콤보',
      'jegi.wind': '바람',
      'jegi.turnEnd': '{name}, 최고 콤보 {n}',
      'jegi.tapHint': '탭!',

      'result.title': '오늘의 결과',
      'result.winnerIs': '{name} 우승!',
      'result.loserIs': '꼴찌는 {name}',
      'result.missionTitle': '패자 벌칙 미션',
      'result.missionWho': '{name}의 미션',
      'result.presetFamily': '가족·아이',
      'result.presetFriends': '친구·어른',
      'result.draw': '미션 뽑기',
      'result.drawShort': '뽑기',
      'result.drawing': '미션을 뽑는 중…',
      'result.missionHint': '아래 버튼을 누르면 벌칙 미션이 정해져요',
      'result.missionDone': '오늘의 벌칙',
      'result.addOwn': '내 미션 관리',
      'result.myMissions': '내가 추가한 미션',
      'result.noCustom': '아직 없어요. 아래에 추가해 보세요.',
      'result.addPh': '새 미션을 입력',
      'result.add': '추가',
      'result.delete': '삭제',
      'result.deleted': '삭제했어요',
      'result.added': '추가했어요',
      'result.replay': '같은 놀이 다시',
      'result.noLoser': '무승부! 이번엔 벌칙 없이 넘어가요',
      'result.drawAgain': '다시 뽑기',
      'result.points': '{n}점',
      'result.yutRank': '{n}등 완주',
      'result.notFinished': '미완주',
      'result.done': '한 판 끝!',

      /* 음성·말풍선 추임새 (매번 랜덤) */
      'say.yutHigh': ['윷이다! 한 번 더!', '모 나왔네 대박!', '제대로 터졌다!', '이 기세면 이긴다!', '한 번 더 간다!'],
      'say.yutCapture': ['낄낄, 잘 가라~', '잡혔지롱! 출발점으로!', '어머 미안~ 다시 시작해!', '우리 말이 더 빨랐네~', '출발선에서 다시 만나요~', '낄낄낄, 고마워!'],
      'say.yutBackdo': ['어이쿠 빽도!', '한 칸 뒤로~', '이런, 되돌아간다!', '빽도! 괜찮아, 괜찮아~'],
      'say.yutFinish': ['하나 들어간다!', '완주! 이 말은 끝났다~', '쏙 들어갔다!'],
      'say.yutStack': ['내 말 업었다! 같이 가자~', '딱 붙었네, 둘이서 간다!'],
      'say.yutNoMove': ['앗, 움직일 말이 없네~', '이번엔 쉬어가는 걸로~'],
      'say.ddkReady': ['자, 친다! 기대해~', '이번엔 무조건 넘어간다!', '손목 스냅 장전!', '가만있어 봐, 한 방 간다?', '이 각도면 되겠는데?'],
      'say.ddkCharge': ['힘 모으는 중~', '조금만 더!', '더 세게!'],
      'say.ddkStrike': ['이야압!', '받아랏!', '간다!'],
      'say.ddkWin': ['오오 뒤집혔다!', '완벽해!', '한 방에 갔네!', '이게 바로 손맛이지!', '보았나, 이 실력!'],
      'say.ddkFail': ['아깝다~ 바람만 스쳤네!', '다시 한 판!', '살짝 모자랐어!', '다음엔 간다!'],
      'say.ggToss': ['던진다!', '하나, 둘, 셋!'],
      'say.ggSuccess': ['집었다!', '손끝이 살아있네~', '좋았어!', '감 잡았어!'],
      'say.ggMiss': ['앗, 떨어졌다!', '아이쿠~', '조금만 더!'],
      'say.ggAll': ['오늘 손끝 최고!', '다 해냈다, 이건 좀 대단한데?'],
      'say.jegiCombo': ['콤보!', '오, 감 좋아!', '아직 여유 있어!', '이대로 쭉!'],
      'say.jegiMiss': ['아이쿠~', '떨어졌네!', '앗!'],
      'say.missionWin': ['당첨! 벌칙 나왔습니다~', '두구두구두구… 됐다!', '꼴찌의 운명이 정해졌다!'],
      'say.win': ['우승 축하해요!', '오늘의 챔피언!', '박수 한 번!' ]
    },

    en: {
      'app.title': 'K-Traditional Games',
      'app.sub': "Korea's classic games, right in your pocket",
      'app.docTitle': 'K-Traditional Games | Yutnori · Ddakji · Gonggi · Jegichagi',
      'common.notReady': 'Coming soon',
      'common.startFail': 'Could not start the game',
      'common.back': 'Back',
      'common.close': 'Close',
      'common.cancel': 'Cancel',
      'common.ok': 'OK',
      'common.start': 'Start',
      'common.next': 'Next',
      'common.again': 'One more',
      'common.lobby': 'Lobby',
      'common.rules': 'Rules',
      'common.quit': 'Leave the game?',
      'common.quitDesc': 'Your progress will be lost.',
      'common.quitYes': 'Leave',
      'common.quitNo': 'Keep playing',
      'common.ranking': 'Ranking',
      'common.winner': 'Winner',
      'common.loser': 'Last place',
      'common.score': 'Score',
      'common.turn': 'Turn',
      'common.round': 'Round',
      'common.you': 'You',
      'common.ai': 'AI',
      'common.tap': 'Tap',
      'common.done': 'Done',
      'common.pts': 'pts',
      'common.go': 'Start',
      'common.finish': 'Finish',
      'common.turnOf': "{name}'s turn",
      'common.yourTurn': 'Your turn',
      'common.pressStart': 'Press the button below to begin',

      'lobby.kicker': 'No install · open the link and play',
      'lobby.hero1': 'K-Traditional',
      'lobby.hero2': 'Games',
      'lobby.lead': 'From yut to jegichagi — one phone, 1 to 4 players.\nThe loser draws a forfeit mission.',
      'lobby.players': 'Playing today',
      'lobby.playersSub': '1–4 players, one phone',
      'lobby.changePlayers': 'Players & names',
      'lobby.pickGame': 'What shall we play?',
      'lobby.pickGameSub': 'Pick a game, set players and names, then go.',
      'lobby.how': 'How it works',
      'lobby.how1': 'Set players',
      'lobby.how2': 'Pick a game',
      'lobby.how3': 'Loser does a mission',
      'lobby.storeTitle': 'Coming soon',
      'lobby.storeSub': 'More ways to keep playing',
      'lobby.ebook': 'Ebook · 72-page indoor guide',
      'lobby.ebookDesc': 'Rules, printable templates and indoor play in 72 pages — made for rainy days, parent meetups and classrooms.',
      'lobby.kit': 'Physical play set',
      'lobby.kitDesc': 'Yut sticks, ddakji, gonggi stones and jegi in one box, ready for small hands.',
      'lobby.ad': 'Advertising & partnership',
      'lobby.adDesc': 'A space kept for ideas that fit children’s play. Links will open here once ready.',
      'lobby.soon': 'Soon',
      'lobby.foot': 'K-Traditional Games · Yutnori · Ddakji · Gonggi · Jegichagi',
      'lobby.foot2': 'No install. Open the link and play.',

      'setup.title': 'Who is playing?',
      'setup.sub': 'One player faces the AI. Two to four share this phone.',
      'setup.count': 'Players',
      'setup.one': 'Solo',
      'setup.oneSub': 'vs AI',
      'setup.two': '2',
      'setup.three': '3',
      'setup.four': '4',
      'setup.namePh': 'Enter a name',
      'setup.quick': 'Quick yut',
      'setup.quickDesc': 'Two pieces instead of four',
      'setup.start': 'Start game',
      'setup.default25': '{n} pieces each',

      'yut.name': 'Yutnori',
      'yut.desc': 'The 29-space yut board with corner shortcuts and captures. Race all four pieces home.',
      'yut.tag1': '1–4 players',
      'yut.tag2': 'Full rules',
      'yut.throw': 'Throw the sticks',
      'yut.throwing': 'Rolling…',
      'yut.do': 'Do',
      'yut.gae': 'Gae',
      'yut.geol': 'Geol',
      'yut.yut': 'Yut',
      'yut.mo': 'Mo',
      'yut.backdo': 'Back-do',
      'yut.extra': 'One more throw!',
      'yut.choose': 'Tap the piece you want to move',
      'yut.noMove': '{name} has no piece to move. Passing the turn.',
      'yut.capture': '{by} captured {name}’s piece!',
      'yut.stack': 'Stacked on your own piece! They travel together.',
      'yut.finishOne': '{name} sent a piece home!',
      'yut.shortcutQ': 'You stopped on a corner. Take the shortcut?',
      'yut.shortcut': 'Shortcut',
      'yut.shortcutSub': '6 spaces along the diagonal',
      'yut.outer': 'Outer path',
      'yut.outerSub': '10 spaces around the edge',
      'yut.centerQ': 'You reached the centre. Which way?',
      'yut.dirTL': 'Toward the top-left corner',
      'yut.dirBR': 'Toward the bottom-right corner',
      'yut.dirTR': 'Toward the top-right corner',
      'yut.dirBL': 'Toward the start (bottom-left)',
      'yut.piecesLeft': '{n} pieces left',
      'yut.aiThinking': 'AI is choosing a piece…',
      'yut.legend': 'Odds · Do 3/16 · Gae 6/16 · Geol 4/16 · Yut 1/16 · Mo 1/16 · Back-do 1/16',
      'yut.turnHint': 'Throw the sticks',
      'yut.moveHint': 'Tap a piece to move it',
      'yut.board': 'Yut board',
      'yut.start': 'Start',
      'yut.stacked': '×',
      'yut.captureShort': 'Capture!',
      'yut.stackShort': 'Stack!',
      'yut.home': '{n}/{total} home',
      'yut.pieceOne': 'piece',
      'yut.rules': [
        'Throw four sticks. Do moves 1 space, Gae 2, Geol 3, Yut 4, Mo 5, and Back-do moves 1 space backward.',
        'Yut, Mo or capturing an opponent earns another throw.',
        'Stop exactly on a corner (bottom-right, top-right) to choose the diagonal shortcut. Stop on the centre to leave in any of four directions.',
        'Land on an opponent and that piece goes back to start. Land on your own piece and they stack, moving together.',
        'Get all four pieces home (two in quick mode) to finish. First to finish wins.'
      ],
      'yut.ruleNote': 'Stacked pieces move as one, and go home together if captured.',

      'ddakji.name': 'Ddakji Flip',
      'ddakji.desc': 'Charge your power, then nail the timing to flip the tile. Three tries each.',
      'ddakji.tag1': '1–4 players',
      'ddakji.tag2': 'Timing',
      'ddakji.rules': [
        'On your turn, press and hold to charge power. Lifting your finger locks it in.',
        'Then tap when the red needle crosses the green zone. Better timing flips more reliably.',
        'Power 45+ with accuracy 50+ flips the tile. Accuracy 85+ flips it even with low power.',
        'Three tries each. Most flips wins; fewest flips is last and draws the forfeit mission.'
      ],
      'ddakji.ruleNote': 'More power makes the needle faster — power and timing pull against each other.',
      'ddakji.charge': 'Press and hold to charge power',
      'ddakji.charging': 'Charging… lift to lock it in',
      'ddakji.strike': 'Tap when the red needle hits the green zone!',
      'ddakji.power': 'Power',
      'ddakji.accuracy': 'Accuracy',
      'ddakji.attempt': 'Try {i}',
      'ddakji.roundInfo': 'Round {r}',
      'ddakji.tries': '{n} tries',
      'ddakji.flipped': 'Flipped!',
      'ddakji.notFlipped': 'Not flipped yet',
      'ddakji.perfect': 'Perfect strike!',
      'ddakji.good': 'Nice!',
      'ddakji.weak': 'Not enough power',
      'ddakji.off': 'Timing was off',
      'ddakji.tapAny': 'Tap the screen',
      'ddakji.stampFront': 'Ddakji',
      'ddakji.stampBack': 'Flip',
      'ddakji.flips': '{n} flipped',
      'ddakji.myTurn': 'Your turn — tap when ready',

      'gonggi.name': 'Gonggi',
      'gonggi.desc': 'From level 1 to the level-5 flip. Snatch the stones before the tossed one lands.',
      'gonggi.tag1': '1–4 players',
      'gonggi.tag2': 'Fingertips',
      'gonggi.rules': [
        'Toss one stone and grab the required number of stones from the ground before it lands.',
        'Level 1 grabs one at a time, level 2 grabs two, level 3 grabs three then one, level 4 grabs four at once.',
        'Level 5 is the flip — toss the stones onto the back of your hand and catch them. Tap in the green zone.',
        'Three misses end your turn. More levels cleared means a higher score.'
      ],
      'gonggi.ruleNote': 'The tossed stone lands faster each level. Tap the stones on screen directly.',
      'gonggi.s1': 'Lv.1',
      'gonggi.s2': 'Lv.2',
      'gonggi.s3': 'Lv.3',
      'gonggi.s4': 'Lv.4',
      'gonggi.s5': 'Lv.5 flip',
      'gonggi.grab': 'Grab {n}',
      'gonggi.tossMsg': 'Tossed! Grab {n} before it lands',
      'gonggi.tapHint': 'Tap the stones to grab them',
      'gonggi.success': 'Clear!',
      'gonggi.foul': 'Dropped it',
      'gonggi.turnEnd': '{name}, three misses — turn over!',
      'gonggi.flipMsg': 'Onto the back of the hand — tap in the green zone!',
      'gonggi.ready': 'Tap when ready',
      'gonggi.startMsg': 'Tap to toss the first stone',
      'gonggi.lives': 'Tries',
      'gonggi.stageClear': '{s} cleared!',

      'jegi.name': 'Jegichagi',
      'jegi.desc': 'Keep the jegi in the air with well-timed taps and build a combo.',
      'jegi.tag1': '1–4 players',
      'jegi.tag2': 'Rhythm',
      'jegi.rules': [
        'The jegi falls from above. Tap when it enters the red zone to kick it back up.',
        'Every hit adds a combo, speeds the jegi up and adds wind drift.',
        'Miss it and that counts as a drop. Three drops end your turn.',
        'Highest combo wins; lowest is last and draws the forfeit mission.'
      ],
      'jegi.ruleNote': 'The red zone is the sweet spot — tap as the jegi passes through it.',
      'jegi.startMsg': 'Tap to toss the jegi',
      'jegi.kickMsg': 'Tap to kick the falling jegi',
      'jegi.kick': 'Kick!',
      'jegi.miss': 'Dropped',
      'jegi.combo': 'Combo',
      'jegi.wind': 'Wind',
      'jegi.turnEnd': '{name}, best combo {n}',
      'jegi.tapHint': 'Tap!',

      'result.title': 'Results',
      'result.winnerIs': '{name} wins!',
      'result.loserIs': 'Last place: {name}',
      'result.missionTitle': 'Loser’s forfeit',
      'result.missionWho': 'Mission for {name}',
      'result.presetFamily': 'Family & kids',
      'result.presetFriends': 'Friends & adults',
      'result.draw': 'Draw a mission',
      'result.drawShort': 'Draw',
      'result.drawing': 'Drawing…',
      'result.missionHint': 'Press the button and the forfeit is decided',
      'result.missionDone': "Today's forfeit",
      'result.addOwn': 'My missions',
      'result.myMissions': 'My own missions',
      'result.noCustom': 'None yet. Add one below.',
      'result.addPh': 'Type a new mission',
      'result.add': 'Add',
      'result.delete': 'Delete',
      'result.deleted': 'Deleted',
      'result.added': 'Added',
      'result.replay': 'Play again',
      'result.noLoser': 'A draw! No forfeit this time',
      'result.drawAgain': 'Draw again',
      'result.points': '{n} pts',
      'result.yutRank': 'Finished {n}',
      'result.notFinished': 'Not finished',
      'result.done': 'That’s a wrap!',

      /* voice & speech-bubble lines (random each time) */
      'say.yutHigh': ['Yut! One more throw!', 'Mo! That’s huge!', 'Perfect roll!', 'On a roll now!', 'Another throw, come on!'],
      'say.yutCapture': ['Hee hee, off you go~', 'Got you! Back to start!', 'Oops, sorry~ start over!', 'My piece was faster~', 'See you at the start line~'],
      'say.yutBackdo': ['Back-do, oh no!', 'One space back~', 'Went the wrong way!', 'Back-do! It’s fine, it’s fine~'],
      'say.yutFinish': ['One piece home!', 'Home! That one’s done~', 'Straight in!'],
      'say.yutStack': ['Carrying my own piece!', 'Stacked! Moving together~'],
      'say.yutNoMove': ['No piece can move~', 'Sitting this one out~'],
      'say.ddkReady': ['Here it comes! Watch this~', 'This one’s going over!', 'Wrist snap, loaded!', 'Hold on, one big hit?', 'This angle looks good?'],
      'say.ddkCharge': ['Charging~', 'A little more!', 'Harder!'],
      'say.ddkStrike': ['Hiyah!', 'Take that!', 'Here!'],
      'say.ddkWin': ['Ooh, it flipped!', 'Perfect!', 'One shot!', 'That’s the feeling!', 'See that? skill!'],
      'say.ddkFail': ['So close~ just the wind!', 'One more try!', 'A little short!', 'Next one’s mine!'],
      'say.ggToss': ['Here we go!', 'One, two, three!'],
      'say.ggSuccess': ['Got it!', 'Quick fingers~', 'Nice!', 'Found the touch!'],
      'say.ggMiss': ['Oops, dropped it!', 'Aigo~', 'Just a bit more!'],
      'say.ggAll': ['Clean sweep!', 'That was serious skill!'],
      'say.jegiCombo': ['Combo!', 'Feeling good!', 'Still going!', 'Keep it up!'],
      'say.jegiMiss': ['Oops~', 'It dropped!', 'Ah!'],
      'say.missionWin': ['Jackpot! A forfeit for you~', 'Drumroll… there it is!', 'The loser’s fate is sealed!'],
      'say.win': ['Congratulations!', 'Champion of the day!', 'Big round of applause!']
    }
  };

  var i18n = {
    lang: 'ko',
    fromQuery: false,
    dict: DICT,
    t: function (key, vars) {
      var table = DICT[this.lang] || DICT.ko;
      var val = table[key];
      if (val === undefined) val = DICT.ko[key];
      if (val === undefined) return key;
      if (typeof val === 'string' && vars) {
        return val.replace(/\{(\w+)\}/g, function (m, k) {
          return vars[k] !== undefined ? vars[k] : m;
        });
      }
      return val;
    },
    list: function (key) {
      var table = DICT[this.lang] || DICT.ko;
      var v = table[key] !== undefined ? table[key] : DICT.ko[key];
      return Array.isArray(v) ? v.slice() : [];
    },
    setLang: function (lang, opts) {
      this.lang = lang === 'en' ? 'en' : 'ko';
      try { localStorage.setItem('kg.lang', this.lang); } catch (e) {}
      document.documentElement.lang = this.lang;
      this.setTitle();
      this.apply(document);
      if (this.fromQuery) this.syncUrl();
      if (!opts || !opts.silent) {
        document.dispatchEvent(new CustomEvent('kg:lang', { detail: { lang: this.lang } }));
      }
    },
    setTitle: function () {
      var v = this.t('app.docTitle');
      if (v) { try { document.title = v; } catch (e) {} }
    },
    /* URL의 ?lang=... 값을 현재 언어로 맞춰 둔다 (?lang= 링크로 들어온 경우 새로고침해도 선택이 유지되도록) */
    syncUrl: function () {
      try {
        if (!global.history || !global.history.replaceState) return;
        var href = global.location.href;
        if (!/[?&]lang=/i.test(href)) return;
        var next = href.replace(/([?&]lang=)[^&#]*/i, '$1' + this.lang);
        global.history.replaceState(null, '', next);
      } catch (e) {}
    },
    apply: function (root) {
      var self = this;
      (root || document).querySelectorAll('[data-i18n]').forEach(function (el) {
        el.textContent = self.t(el.getAttribute('data-i18n'));
      });
      (root || document).querySelectorAll('[data-i18n-ph]').forEach(function (el) {
        el.setAttribute('placeholder', self.t(el.getAttribute('data-i18n-ph')));
      });
      (root || document).querySelectorAll('[data-i18n-title]').forEach(function (el) {
        el.setAttribute('title', self.t(el.getAttribute('data-i18n-title')));
      });
    }
  };

  global.KG = global.KG || {};
  global.KG.i18n = i18n;
  global.KG.t = function (k, v) { return i18n.t(k, v); };

  /* 언어 결정 순서: ?lang= 쿼리 → 저장된 선택 → 브라우저 언어(ko* → 한국어, 그 외 → 영어) */
  function langFromQuery() {
    try {
      var m = /[?&]lang=([^&#]*)/i.exec(global.location.search || '');
      if (!m) return null;
      var v = decodeURIComponent(m[1] || '').toLowerCase().replace(/_/g, '-');
      if (v === 'ko' || v.indexOf('ko-') === 0 || v === 'kr') return 'ko';
      if (v === 'en' || v.indexOf('en-') === 0) return 'en';
    } catch (e) {}
    return null;
  }

  var resolved = langFromQuery();
  if (resolved) {
    i18n.fromQuery = true;
  } else {
    try {
      var saved = localStorage.getItem('kg.lang');
      if (saved === 'en' || saved === 'ko') resolved = saved;
    } catch (e) {}
  }
  if (!resolved) {
    var nav = '';
    try {
      nav = String((navigator.languages && navigator.languages[0]) || navigator.language || navigator.userLanguage || '');
    } catch (e) { nav = ''; }
    // 브라우저 언어를 알 수 없으면 기존 기본값(한국어)을 유지
    resolved = (nav === '' || /^ko\b/i.test(nav)) ? 'ko' : 'en';
  }
  i18n.lang = resolved;
  document.documentElement.lang = i18n.lang;
  i18n.setTitle();
})(window);
