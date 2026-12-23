# TORQUE Sports

사람 두 팀과 휴머노이드 로봇 두 팀이 겨루는 스포츠 게임. 한 경기 또는 4강 토너먼트. 설치 없이 브라우저에서 실행됩니다.

| 종목 | 경로 | 상태 |
|---|---|---|
| 3대3 농구 (TORQUE 3x3) | `basketball/` | 플레이 가능 |
| 풋살 | | 예정 |

## 실행

```bash
python3 -m http.server 8000
```

`http://localhost:8000` 접속. 파일을 직접 더블클릭하면 모델을 읽지 못하므로 서버로 여세요.

## GitHub Pages

`main`에 push하면 GitHub Actions가 자동으로 배포합니다. (Settings → Pages → Source: GitHub Actions)

## 농구 조작

| 키 | 공격 | 수비 |
|---|---|---|
| 방향키 / Shift | 이동 / 질주 | 이동 / 질주 |
| D | 슛 (누르고 있다가 떼기) | 블록, 리바운드 |
| S | 패스 | 선수 전환 |
| A | 페이크 | 스틸 |
| Space | 돌파 | |
| W | 기세 | 기세 |
| C | 시점 전환 | 시점 전환 |

## 구조

| 파일 | 역할 |
|---|---|
| `basketball/js/sim.js` | 규칙, 물리, AI |
| `basketball/js/urdf.js` | URDF 로봇, IK |
| `basketball/js/human.js` | 사람 선수, 옷, 스킨 메시 |
| `basketball/js/motion.js` | 동작 생성, 모션캡처 재생 |
| `basketball/js/stage.js`, `places.js` | 렌더링, 경기장 |
| `basketball/js/main.js`, `sound.js` | 화면, 입력, 소리 |
| `data/` | 로봇·사람 메시, 피부, 모션 데이터 (종목 공용) |
| `vendor/` | three.js |

## 외부 자료

| 자료 | 출처 | 라이선스 |
|---|---|---|
| R1, G1 (Inspire 손), H2 | Unitree Robotics `unitree_ros` | BSD-3-Clause |
| AI Sapiens K1 | ROBOTIS `ai_sapiens` | Apache-2.0 |
| X2 | AgiBot `agibot_x2_urdf` | Mulan PSL v2 |
| Tienkung 2 Lite | X-Humanoid `TienKung-Lab` | BSD-3-Clause |
| 인체, 피부, 머리카락, 눈썹 | MakeHuman 시스템 자료 | CC0 1.0 |
| three.js r149 | three.js authors | MIT |

메시는 웹용으로 경량화하고 색을 바꿨습니다. 사람 선수는 모두 가상 인물입니다. 전문은 `licenses/`에 있습니다. 각 제조사와 제휴한 게임이 아닙니다.

동작 데이터: The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
