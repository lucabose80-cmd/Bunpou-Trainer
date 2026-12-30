import { Exercise, GrammarPoint } from '../types/grammar';
import { cloze, dialogue, fix, puzzle, translate } from './exerciseBuilders';

/** Points of the common N5 and N4 lists that the first four grammar files did not cover. */
export const JLPT_GRAMMAR: GrammarPoint[] = [
  // ------------------------------------------------------------------ N5
  {
    id: 'n5-ne-yo',
    level: 'N5',
    category: 'nuance',
    pattern: '〜ね / 〜よ',
    reading: 'ね / よ',
    titleDe: 'Satzende: Zustimmung suchen & hinweisen',
    summaryDe: 'ね sucht Zustimmung („nicht wahr?“), よ gibt dem Zuhörer eine neue Information („übrigens!“).',
    formation: 'Satz + ね · Satz + よ',
    tipDe: 'Faustregel: Weiß der andere es schon, passt ね. Weiß er es noch nicht, passt よ.',
    examples: [
      { jp: '今日[きょう]は寒[さむ]いですね。', de: 'Heute ist es kalt, nicht wahr?' },
      { jp: 'あの店[みせ]はおいしいですよ。', de: 'Der Laden dort ist lecker, sage ich dir.' },
    ],
  },
  {
    id: 'n5-wo-kudasai',
    level: 'N5',
    category: 'requests',
    pattern: '〜をください',
    reading: 'をください',
    titleDe: 'Etwas verlangen („… bitte“)',
    summaryDe: 'So bestellst oder verlangst du eine Sache. Bei einer Handlung nimmst du stattdessen 〜てください.',
    formation: 'Nomen + を + (Menge) + ください',
    tipDe: 'Die Menge steht zwischen を und ください: コーヒーを二[ふた]つください.',
    examples: [
      { jp: 'この本[ほん]をください。', de: 'Dieses Buch, bitte.' },
      { jp: 'お茶[ちゃ]を二[ふた]つください。', de: 'Zwei Tee, bitte.' },
    ],
  },
  {
    id: 'n5-counters',
    level: 'N5',
    category: 'particles',
    pattern: 'Zählwörter & 〜に〜回[かい]',
    reading: 'まい / ほん / ひき / かい',
    titleDe: 'Mengen & Häufigkeit („zweimal pro Woche“)',
    summaryDe: 'Zahl und Zählwort stehen meist ohne Partikel direkt vor dem Verb. Zeitraum + に nennt die Häufigkeit.',
    formation: 'Nomen + を/が + Zahl + Zählwort + Verb · Zeitraum + に + Zahl + 回[かい]',
    tipDe: '枚[まい] = flach · 本[ほん] = lang · 匹[ひき] = kleine Tiere · 冊[さつ] = Bücher · 台[だい] = Maschinen · 人[にん] = Personen.',
    examples: [
      { jp: '切手[きって]を三枚[さんまい]買[か]いました。', de: 'Ich habe drei Briefmarken gekauft.' },
      { jp: '一週間[いっしゅうかん]に二回[にかい]泳[およ]ぎます。', de: 'Ich schwimme zweimal pro Woche.' },
    ],
  },
  {
    id: 'n5-amari-zenzen',
    level: 'N5',
    category: 'nuance',
    pattern: 'あまり〜ない / 全然[ぜんぜん]〜ない',
    reading: 'あまり / ぜんぜん',
    titleDe: 'Nicht besonders & überhaupt nicht',
    summaryDe: 'あまり („nicht besonders“) und 全然[ぜんぜん] („überhaupt nicht“) brauchen eine Verneinung am Satzende.',
    formation: 'あまり / 全然[ぜんぜん] + verneintes Verb oder Adjektiv',
    tipDe: 'Häufigkeit von viel nach wenig: いつも → よく → 時々[ときどき] → あまり → 全然[ぜんぜん].',
    examples: [
      { jp: 'テレビはあまり見[み]ません。', de: 'Ich sehe nicht viel fern.' },
      { jp: 'お酒[さけ]は全然[ぜんぜん]飲[の]みません。', de: 'Ich trinke überhaupt keinen Alkohol.' },
    ],
  },
  {
    id: 'n5-mou-mada',
    level: 'N5',
    category: 'conditions',
    pattern: 'もう〜ました / まだ〜ていません',
    reading: 'もう / まだ',
    titleDe: 'Schon & noch nicht',
    summaryDe: 'もう + Vergangenheit heißt „schon“. Ist etwas noch nicht passiert, steht まだ mit 〜ていません, nicht mit 〜ませんでした.',
    formation: 'もう + Verb(ました) · まだ + Verb(て-Form) + いません',
    tipDe: 'Kurze Antwort auf eine Frage mit もう: いいえ、まだです.',
    examples: [
      { jp: 'もう昼[ひる]ごはんを食[た]べましたか。', de: 'Hast du schon zu Mittag gegessen?' },
      { jp: 'いいえ、まだ食[た]べていません。', de: 'Nein, ich habe noch nicht gegessen.' },
    ],
  },
  {
    id: 'n5-noun-modifier',
    level: 'N5',
    category: 'verbs',
    pattern: 'Satz + Nomen',
    reading: 'かったほん',
    titleDe: 'Nomen mit einem Satz beschreiben',
    summaryDe: 'Was im Deutschen ein Relativsatz ist, steht im Japanischen ohne Verbindungswort direkt vor dem Nomen.',
    formation: 'Verb (einfache Form: 〜る / 〜た / 〜ない / 〜ている) + Nomen',
    tipDe: 'Vor dem Nomen nie die ます-Form. Das Subjekt im Beschreibungssatz bekommt が, nicht は.',
    examples: [
      { jp: '昨日[きのう]買[か]った本[ほん]は面白[おもしろ]いです。', de: 'Das Buch, das ich gestern gekauft habe, ist interessant.' },
      { jp: '母[はは]が作[つく]る料理[りょうり]が好[す]きです。', de: 'Ich mag das Essen, das meine Mutter kocht.' },
    ],
  },
  {
    id: 'n5-n-desu',
    level: 'N5',
    category: 'reasons',
    pattern: '〜んです',
    reading: 'んです',
    titleDe: 'Hintergrund erklären („es ist nämlich so“)',
    summaryDe: 'Gibt eine Erklärung oder fragt nach dem Hintergrund einer Situation, die man gerade sieht oder hört.',
    formation: 'Verb/い-Adj (einfache Form) + んです · Nomen/な-Adj + な + んです',
    tipDe: 'Geschrieben oft 〜のです. Bei einer neutralen Frage ohne Anlass bleibt man bei 〜ますか.',
    examples: [
      { jp: 'どうしたんですか。', de: 'Was ist denn los?' },
      { jp: '頭[あたま]が痛[いた]いんです。', de: 'Ich habe nämlich Kopfschmerzen.' },
    ],
  },

  // ------------------------------------------------------------------ N4
  {
    id: 'n4-jidoushi-tadoushi',
    level: 'N4',
    category: 'verbs',
    pattern: '開[あ]く / 開[あ]ける',
    reading: 'じどうし / たどうし',
    titleDe: 'Verbpaare: von selbst oder durch jemanden',
    summaryDe: 'Intransitive Verben beschreiben, was passiert (が). Transitive Verben beschreiben, was jemand tut (を).',
    formation: 'Sache + が + intransitives Verb · Person + が + Sache + を + transitives Verb',
    tipDe: 'Lerne die Paare zusammen: 閉[し]まる/閉[し]める · つく/つける · 消[き]える/消[け]す · 始[はじ]まる/始[はじ]める · 落[お]ちる/落[お]とす.',
    examples: [
      { jp: 'ドアが開[あ]きました。', de: 'Die Tür ging auf.' },
      { jp: '私[わたし]がドアを開[あ]けました。', de: 'Ich habe die Tür aufgemacht.' },
    ],
  },
  {
    id: 'n4-ku-suru',
    level: 'N4',
    category: 'verbs',
    pattern: '〜くする / 〜にする',
    reading: 'くする / にする',
    titleDe: 'Etwas verändern & sich für etwas entscheiden',
    summaryDe: 'Jemand macht etwas anders als vorher. Mit einem Nomen heißt 〜にする auch „ich nehme …“.',
    formation: 'い-Adj: 〜い → 〜くする · な-Adj / Nomen + にする',
    tipDe: '〜くなる = es wird von selbst so, 〜くする = jemand macht es so.',
    examples: [
      { jp: '部屋[へや]を明[あか]るくしました。', de: 'Ich habe das Zimmer heller gemacht.' },
      { jp: '私[わたし]はコーヒーにします。', de: 'Ich nehme Kaffee.' },
    ],
  },
  {
    id: 'n4-naide-nakute',
    level: 'N4',
    category: 'reasons',
    pattern: '〜ないで / 〜なくて',
    reading: 'ないで / なくて',
    titleDe: 'Ohne zu … & weil nicht …',
    summaryDe: '〜ないで beschreibt, was man dabei nicht tut („ohne zu“). 〜なくて nennt einen Grund für ein Gefühl oder Ergebnis.',
    formation: 'Verb (ない-Form) + で · Verb (ない-Form): 〜ない → 〜なくて',
    tipDe: 'Nach 〜なくて folgt meist ein Gefühl oder ein Problem: 困[こま]りました, 残念[ざんねん]です, すみません.',
    examples: [
      { jp: '朝[あさ]ごはんを食[た]べないで出[で]かけました。', de: 'Ich bin ausgegangen, ohne zu frühstücken.' },
      { jp: '漢字[かんじ]が読[よ]めなくて、困[こま]りました。', de: 'Ich konnte die Kanji nicht lesen und war ratlos.' },
    ],
  },
  {
    id: 'n4-made-ni',
    level: 'N4',
    category: 'conditions',
    pattern: '〜までに',
    reading: 'までに',
    titleDe: 'Bis spätestens',
    summaryDe: 'Nennt eine Frist, bis zu der etwas einmal erledigt sein muss.',
    formation: 'Zeitpunkt + までに · Verb (Grundform) + までに',
    tipDe: 'まで = die ganze Zeit bis dahin (五時[ごじ]まで働[はたら]く), までに = irgendwann vorher fertig.',
    examples: [
      { jp: '金曜日[きんようび]までにレポートを出[だ]してください。', de: 'Bitte gib den Bericht bis Freitag ab.' },
    ],
  },
  {
    id: 'n4-aida',
    level: 'N4',
    category: 'conditions',
    pattern: '〜間[あいだ] / 〜間[あいだ]に',
    reading: 'あいだ / あいだに',
    titleDe: 'Während (die ganze Zeit / irgendwann)',
    summaryDe: '〜間[あいだ] heißt „die ganze Zeit über“, 〜間[あいだ]に heißt „irgendwann in dieser Zeit“.',
    formation: 'Verb (ている) / Nomen + の + 間[あいだ] · mit に für ein einmaliges Ereignis',
    tipDe: 'Bei 〜ながら tut dieselbe Person beides, bei 〜間[あいだ] können es verschiedene sein.',
    examples: [
      { jp: '夏休[なつやす]みの間[あいだ]、ずっと働[はたら]いていました。', de: 'Ich habe die ganzen Sommerferien über gearbeitet.' },
      { jp: '子[こ]どもが寝[ね]ている間[あいだ]に、掃除[そうじ]をしました。', de: 'Während das Kind schlief, habe ich geputzt.' },
    ],
  },
  {
    id: 'n4-mama',
    level: 'N4',
    category: 'conditions',
    pattern: '〜まま',
    reading: 'まま',
    titleDe: 'Unverändert so lassen',
    summaryDe: 'Ein Zustand bleibt bestehen, obwohl man eigentlich etwas daran geändert hätte.',
    formation: 'Verb (た-Form) + まま · Nomen + の + まま',
    tipDe: 'Der typische Prüfungssatz: 電気[でんき]をつけたまま寝[ね]ました.',
    examples: [
      { jp: '窓[まど]を開[あ]けたまま、出[で]かけました。', de: 'Ich bin ausgegangen und habe das Fenster offen gelassen.' },
      { jp: 'この野菜[やさい]は生[なま]のまま食[た]べられます。', de: 'Dieses Gemüse kann man roh essen.' },
    ],
  },
  {
    id: 'n4-baai',
    level: 'N4',
    category: 'conditions',
    pattern: '〜場合[ばあい]は',
    reading: 'ばあいは',
    titleDe: 'Im Fall, dass …',
    summaryDe: 'Sagt, was in einem bestimmten Fall zu tun ist. Typisch für Regeln, Aushänge und Durchsagen.',
    formation: 'Verb (Grund-/た-/ない-Form) · い-Adj · な-Adj + な · Nomen + の + 場合[ばあい]は',
    tipDe: 'Sachlicher als 〜とき oder 〜たら und nicht für Ereignisse, die schon passiert sind.',
    examples: [
      { jp: '遅[おく]れる場合[ばあい]は、電話[でんわ]してください。', de: 'Falls du dich verspätest, ruf bitte an.' },
      { jp: '雨[あめ]の場合[ばあい]は、中止[ちゅうし]です。', de: 'Bei Regen fällt es aus.' },
    ],
  },
  {
    id: 'n4-te-iku-kuru',
    level: 'N4',
    category: 'verbs',
    pattern: '〜ていく / 〜てくる',
    reading: 'ていく / てくる',
    titleDe: 'Richtung & Entwicklung',
    summaryDe: '〜てくる: zum Sprecher her oder bis jetzt. 〜ていく: vom Sprecher weg oder von jetzt an weiter.',
    formation: 'Verb (て-Form) + いく / くる',
    tipDe: 'ちょっと買[か]ってきます heißt wörtlich „ich kaufe es und komme wieder“.',
    examples: [
      { jp: '飲[の]み物[もの]を買[か]ってきます。', de: 'Ich gehe Getränke kaufen (und komme wieder).' },
      { jp: 'だんだん寒[さむ]くなってきました。', de: 'Es ist allmählich kalt geworden.' },
      { jp: 'これからも勉強[べんきょう]を続[つづ]けていきます。', de: 'Ich werde auch weiterhin lernen.' },
    ],
  },
  {
    id: 'n4-hajimeru-owaru',
    level: 'N4',
    category: 'verbs',
    pattern: '〜始[はじ]める / 〜続[つづ]ける / 〜終[お]わる / 〜出[だ]す',
    reading: 'はじめる / つづける / おわる / だす',
    titleDe: 'Anfangen, weitermachen & fertig werden',
    summaryDe: 'Ein zweites Verb am ます-Stamm zeigt Beginn, Dauer oder Ende einer Handlung.',
    formation: 'Verb (ます-Stamm) + 始[はじ]める / 続[つづ]ける / 終[お]わる / 出[だ]す',
    tipDe: '〜出[だ]す beginnt plötzlich und ungeplant: 急[きゅう]に泣[な]き出[だ]しました.',
    examples: [
      { jp: '先月[せんげつ]、日本語[にほんご]を習[なら]い始[はじ]めました。', de: 'Letzten Monat habe ich angefangen, Japanisch zu lernen.' },
      { jp: '急[きゅう]に雨[あめ]が降[ふ]り出[だ]しました。', de: 'Plötzlich fing es an zu regnen.' },
    ],
  },
  {
    id: 'n4-kata',
    level: 'N4',
    category: 'nuance',
    pattern: '〜方[かた]',
    reading: 'かた',
    titleDe: 'Art und Weise („wie man … macht“)',
    summaryDe: 'Macht aus einem Verb ein Nomen: die Art, wie man etwas tut.',
    formation: 'Verb (ます-Stamm) + 方[かた] · aus を wird の',
    tipDe: 'Aus 漢字[かんじ]を読[よ]む wird 漢字[かんじ]の読[よ]み方[かた].',
    examples: [
      { jp: 'この漢字[かんじ]の読[よ]み方[かた]を教[おし]えてください。', de: 'Bitte sag mir, wie man dieses Kanji liest.' },
    ],
  },
  {
    id: 'n4-toka-sa',
    level: 'N4',
    category: 'nuance',
    pattern: '〜とか〜とか / 〜さ / 〜てよかった',
    reading: 'とか / さ / てよかった',
    titleDe: 'Beispiele, Maße & „zum Glück“',
    summaryDe: 'とか nennt Beispiele, さ macht aus einem Adjektiv ein Nomen (長[なが]さ = Länge), 〜てよかった heißt „gut, dass“.',
    formation: 'Nomen/Verb + とか · い-Adj ohne い / な-Adj + さ · Verb (て-Form) + よかった',
    tipDe: 'Aus いい wird よさ. とか ist gesprochen, や klingt schriftlicher.',
    examples: [
      { jp: '休[やす]みの日[ひ]は、本[ほん]を読[よ]むとか散歩[さんぽ]するとかしています。', de: 'An freien Tagen lese ich zum Beispiel oder gehe spazieren.' },
      { jp: 'この山[やま]の高[たか]さは千[せん]メートルです。', de: 'Die Höhe dieses Berges ist 1000 Meter.' },
      { jp: '日本[にほん]に来[き]てよかったです。', de: 'Ich bin froh, dass ich nach Japan gekommen bin.' },
    ],
  },
  {
    id: 'n4-ga-suru',
    level: 'N4',
    category: 'nuance',
    pattern: '〜がする',
    reading: 'がする',
    titleDe: 'Geräusch, Geruch & Geschmack wahrnehmen',
    summaryDe: 'Was man hört, riecht, schmeckt oder spürt, steht mit がする.',
    formation: '音[おと] / 声[こえ] / 匂[にお]い / 味[あじ] / 気[き] + がする',
    tipDe: '気[き]がする heißt „ich habe das Gefühl, dass …“.',
    examples: [
      { jp: 'いい匂[にお]いがします。', de: 'Es riecht gut.' },
      { jp: '外[そと]で変[へん]な音[おと]がしました。', de: 'Draußen war ein seltsames Geräusch.' },
    ],
  },
  {
    id: 'n4-ni-tsuite',
    level: 'N4',
    category: 'particles',
    pattern: '〜について',
    reading: 'について',
    titleDe: 'Über ein Thema',
    summaryDe: 'Nennt das Thema, über das man spricht, schreibt, nachdenkt oder forscht.',
    formation: 'Nomen + について · Nomen + についての + Nomen',
    tipDe: 'Nicht für Orte: „über der Stadt“ ist 町[まち]の上[うえ].',
    examples: [
      { jp: '日本[にほん]の文化[ぶんか]について調[しら]べています。', de: 'Ich recherchiere über die japanische Kultur.' },
    ],
  },
  {
    id: 'n4-you-ni-mitai-ni',
    level: 'N4',
    category: 'nuance',
    pattern: '〜のように / 〜みたいに',
    reading: 'のように / みたいに',
    titleDe: 'So wie … (Vergleich)',
    summaryDe: 'Vergleicht mit etwas Ähnlichem oder nennt ein Beispiel. みたいに ist die lockere Form.',
    formation: 'Nomen + の + ように / ような · Nomen + みたいに / みたいな',
    tipDe: 'に vor Verb und Adjektiv, な vor einem Nomen: 夢[ゆめ]のような話[はなし].',
    examples: [
      { jp: '彼[かれ]は日本人[にほんじん]のように話[はな]します。', de: 'Er spricht wie ein Japaner.' },
      { jp: '今日[きょう]は春[はる]みたいに暖[あたた]かいです。', de: 'Heute ist es warm wie im Frühling.' },
    ],
  },
  {
    id: 'n4-ru-koto-ga-aru',
    level: 'N4',
    category: 'nuance',
    pattern: '〜ことがある (manchmal)',
    reading: 'ことがある',
    titleDe: 'Es kommt vor, dass …',
    summaryDe: 'Mit der Grundform oder ない-Form: Etwas passiert manchmal.',
    formation: 'Verb (Grund-/ない-Form) + ことがあります',
    tipDe: 'Mit der た-Form ist es dagegen eine Erfahrung: 食[た]べたことがある = schon einmal gegessen.',
    examples: [
      { jp: '時々[ときどき]、朝[あさ]ごはんを食[た]べないことがあります。', de: 'Manchmal kommt es vor, dass ich nicht frühstücke.' },
    ],
  },
  {
    id: 'n4-hazu-ga-nai',
    level: 'N4',
    category: 'nuance',
    pattern: '〜はずがない',
    reading: 'はずがない',
    titleDe: 'Kann nicht sein',
    summaryDe: 'Du hast einen klaren Grund, etwas für unmöglich zu halten.',
    formation: 'Verb/い-Adj (einfache Form) · な-Adj + な · Nomen + の + はずがありません',
    tipDe: '〜ないはずです ist schwächer: „dürfte eigentlich nicht“.',
    examples: [
      { jp: '彼[かれ]がそんなことを言[い]うはずがありません。', de: 'Es kann nicht sein, dass er so etwas sagt.' },
    ],
  },
  {
    id: 'n4-te-hoshii',
    level: 'N4',
    category: 'requests',
    pattern: '〜てほしい',
    reading: 'てほしい',
    titleDe: 'Wollen, dass jemand etwas tut',
    summaryDe: 'Der Wunsch richtet sich an eine andere Person. Die Person steht mit に.',
    formation: 'Person + に + Verb (て-Form) + ほしいです · Verneinung: 〜ないでほしいです',
    tipDe: 'Was du selbst tun willst, steht mit 〜たい: 行[い]きたい ≠ 行[い]ってほしい.',
    examples: [
      { jp: '友達[ともだち]にパーティーに来[き]てほしいです。', de: 'Ich möchte, dass mein Freund zur Party kommt.' },
    ],
  },
  {
    id: 'n4-tara-dou',
    level: 'N4',
    category: 'requests',
    pattern: '〜たらどうですか / 〜たらいいですか',
    reading: 'たらどうですか / たらいいですか',
    titleDe: 'Etwas vorschlagen & um Rat fragen',
    summaryDe: '〜たらどうですか schlägt etwas vor, Fragewort + 〜たらいいですか fragt, was man tun soll.',
    formation: 'Verb (た-Form) + ら + どうですか / いいですか',
    tipDe: 'Gegenüber Höhergestellten klingt 〜たらどうですか leicht vorwurfsvoll.',
    examples: [
      { jp: '薬[くすり]を飲[の]んだらどうですか。', de: 'Wie wäre es, wenn du Medizin nimmst?' },
      { jp: 'どこで切符[きっぷ]を買[か]ったらいいですか。', de: 'Wo soll ich die Fahrkarte kaufen?' },
    ],
  },
  {
    id: 'n4-yotei-hitsuyou',
    level: 'N4',
    category: 'requests',
    pattern: '〜予定[よてい]です / 〜必要[ひつよう]がある',
    reading: 'よていです / ひつようがある',
    titleDe: 'Geplant sein & nötig sein',
    summaryDe: '予定[よてい] nennt einen festen Plan, 必要[ひつよう]がある eine sachliche Notwendigkeit.',
    formation: 'Verb (Grundform) + 予定[よてい]です / 必要[ひつよう]があります · Nomen + の予定[よてい]です / が必要[ひつよう]です',
    tipDe: 'つもり ist deine eigene Absicht, 予定[よてい] steht eher schon im Kalender.',
    examples: [
      { jp: '来月[らいげつ]、京都[きょうと]へ行[い]く予定[よてい]です。', de: 'Nächsten Monat ist eine Reise nach Kyoto geplant.' },
      { jp: 'もう一度[いちど]調[しら]べる必要[ひつよう]があります。', de: 'Man muss es noch einmal prüfen.' },
    ],
  },
  {
    id: 'n4-nasai',
    level: 'N4',
    category: 'requests',
    pattern: '〜なさい / 〜ろ・〜え / 〜な',
    reading: 'なさい / ろ / な',
    titleDe: 'Befehle & Verbote',
    summaryDe: '〜なさい sagen Eltern und Lehrer. Die Befehlsform und das Verbot mit な stehen auf Schildern oder klingen grob.',
    formation: 'ます-Stamm + なさい · Ichidan: る → ろ · Godan: u → e-Reihe · Grundform + な · する → しろ · 来[く]る → 来[こ]い',
    tipDe: 'Beim Sport üblich: 頑張[がんば]れ! Auf Schildern: 止[と]まれ, 入[はい]るな.',
    examples: [
      { jp: '早[はや]く寝[ね]なさい。', de: 'Geh jetzt schlafen!' },
      { jp: 'ここに入[はい]るな。', de: 'Hier nicht betreten!' },
      { jp: '止[と]まれ。', de: 'Halt!' },
    ],
  },
  {
    id: 'n4-o-kudasai',
    level: 'N4',
    category: 'requests',
    pattern: 'お〜ください',
    reading: 'お〜ください',
    titleDe: 'Höfliche Aufforderung an Kunden & Gäste',
    summaryDe: 'Respektvoller als 〜てください, typisch in Läden, Hotels und Durchsagen.',
    formation: 'お + ます-Stamm + ください · ご + chinesisches Nomen + ください',
    tipDe: 'する-Verben meist mit ご: ご注意[ちゅうい]ください, ご利用[りよう]ください.',
    examples: [
      { jp: '少々[しょうしょう]お待[ま]ちください。', de: 'Bitte warten Sie einen Moment.' },
      { jp: 'こちらにお名前[なまえ]をお書[か]きください。', de: 'Bitte schreiben Sie hier Ihren Namen.' },
    ],
  },
  {
    id: 'n4-kudasaru-itadaku',
    level: 'N4',
    category: 'requests',
    pattern: '差[さ]し上[あ]げる / いただく / くださる',
    reading: 'さしあげる / いただく / くださる',
    titleDe: 'Geben & bekommen, höflich',
    summaryDe: 'Höfliche Gegenstücke zu あげる, もらう und くれる, wenn eine höhergestellte Person beteiligt ist.',
    formation: 'Person に + 差[さ]し上[あ]げます · Person に + いただきます · Person が + くださいます · auch mit Verb (て-Form)',
    tipDe: 'Bei いただく bist du das Subjekt (に), bei くださる der andere (が): 先生[せんせい]が教[おし]えてくださいました.',
    examples: [
      { jp: '先生[せんせい]に辞書[じしょ]をいただきました。', de: 'Ich habe vom Lehrer ein Wörterbuch bekommen.' },
      { jp: '先生[せんせい]が辞書[じしょ]をくださいました。', de: 'Der Lehrer hat mir ein Wörterbuch geschenkt.' },
      { jp: '社長[しゃちょう]に花[はな]を差[さ]し上[あ]げました。', de: 'Ich habe dem Firmenchef Blumen überreicht.' },
    ],
  },
];

export const JLPT_EXERCISES: Exercise[] = [
  // n5-ne-yo
  cloze('n5-ne-yo', 'Schönes Wetter, nicht wahr?', 'いい天気[てんき]です{ね}。', 'Zustimmung suchen', {
    hint: 'Beide sehen das Wetter.', expl: 'ね sucht Zustimmung zu etwas, das beide wissen.',
  }),
  puzzle('n5-ne-yo', 'Achtung, das ist heiß!', 'それは/熱[あつ]い/です/よ。', 'ね。', {
    hint: 'Der andere weiß es noch nicht.', expl: 'よ gibt dem Zuhörer eine neue Information, hier eine Warnung.',
  }),
  fix('n5-ne-yo', 'Wie hinweisen? (Der andere weiß nicht, dass heute zu ist.)', '銀行[ぎんこう]は/今日[きょう]/休[やす]みです/{ね。>よ。}', {
    hint: 'Neue Information → よ.', expl: 'Der andere weiß es nicht, darum よ statt ね.',
  }),
  dialogue('n5-ne-yo', 'Ihr esst zusammen im Restaurant.', { name: 'ユキ', jp: 'このケーキはおいしいですね。', de: 'Der Kuchen ist lecker, nicht wahr?' }, 'Stimme zu: „Ja, er ist lecker, nicht wahr?“', ['そうですね。おいしいですね。', 'はい、おいしいですね。', 'ええ、おいしいですね。', 'そうですね。', 'おいしいですね。'], {
    hint: 'Zustimmen mit ね.', expl: 'Wer zustimmt, benutzt ebenfalls ね: そうですね.',
  }),

  // n5-wo-kudasai
  cloze('n5-wo-kudasai', 'Wasser, bitte.', '水[みず]{をください}。', 'etwas verlangen', {
    hint: 'Nomen + を + ください.', expl: 'Eine Sache verlangt man mit 〜をください.',
  }),
  puzzle('n5-wo-kudasai', 'Drei von diesen Äpfeln, bitte.', 'この/りんごを/三[みっ]つ/ください。', 'が', {
    hint: 'Die Menge steht direkt vor ください.', expl: 'Reihenfolge: Sache + を + Menge + ください.',
  }),
  fix('n5-wo-kudasai', 'Einen Kaffee, bitte.', 'コーヒー/{が>を}/ください。', {
    hint: 'Was man haben will, ist das Objekt.', expl: 'ください verlangt die Partikel を.',
  }),
  dialogue('n5-wo-kudasai', 'Im Café fragt die Bedienung nach deiner Bestellung.', { name: '店員[てんいん]', jp: 'ご注文[ちゅうもん]は何[なん]ですか。', de: 'Was möchten Sie bestellen?' }, 'Bestelle: „Tee, bitte.“', ['お茶[ちゃ]をください。', 'お茶[ちゃ]をお願[ねが]いします。'], {
    hint: 'お茶[ちゃ] + を + ください.', expl: 'Auch お願[ねが]いします ist hier richtig und höflich.',
  }),

  // n5-counters
  cloze('n5-counters', 'Ich habe drei Bücher gekauft.', '本[ほん]を三[さん]{冊[さつ]}買[か]いました。', 'Zählwort für Bücher', {
    hint: 'Bücher und Hefte.', expl: 'Gebundenes zählt man mit 冊[さつ].',
  }),
  puzzle('n5-counters', 'Ich gehe zweimal pro Monat ins Kino.', '一[いっ]か月[げつ]/に/二回[にかい]/映画[えいが]を/見[み]に行[い]きます。', 'で', {
    hint: 'Zeitraum + に + Anzahl.', expl: 'Häufigkeit: Zeitraum + に + 回[かい].',
  }),
  fix('n5-counters', 'Da sind zwei Katzen.', '猫[ねこ]が/{二枚[にまい]>二匹[にひき]}/います。', {
    hint: 'Welches Zählwort haben kleine Tiere?', expl: '枚[まい] zählt flache Dinge, kleine Tiere zählt man mit 匹[ひき].',
  }),
  dialogue('n5-counters', 'Ein Kollege fragt nach deinem Sport.', { name: 'ケン', jp: '一週間[いっしゅうかん]に何回[なんかい]泳[およ]ぎますか。', de: 'Wie oft schwimmst du pro Woche?' }, 'Antworte: „Ich schwimme dreimal.“', ['三回[さんかい]泳[およ]ぎます。', '一週間[いっしゅうかん]に三回[さんかい]泳[およ]ぎます。', '三回[さんかい]です。'], {
    hint: 'Zahl + 回[かい] + Verb.', expl: 'Die Anzahl steht ohne Partikel vor dem Verb.',
  }),

  // n5-amari-zenzen
  cloze('n5-amari-zenzen', 'Dieses Buch ist nicht besonders interessant.', 'この本[ほん]は{あまり}面白[おもしろ]くないです。', 'nicht besonders', {
    hint: 'Schwächer als „überhaupt nicht“.', expl: 'あまり + Verneinung = nicht besonders.',
  }),
  puzzle('n5-amari-zenzen', 'Ich verstehe überhaupt kein Französisch.', 'フランス語[ご]は/全然[ぜんぜん]/分[わ]かり/ません。', 'ます。', {
    hint: 'Das Satzende ist verneint.', expl: '全然[ぜんぜん] verlangt eine Verneinung.',
  }),
  fix('n5-amari-zenzen', 'Ich trinke nicht viel Kaffee.', 'コーヒーは/あまり/{飲[の]みます。>飲[の]みません。|飲[の]まないです。}', {
    hint: 'あまり braucht etwas am Satzende.', expl: 'あまり steht immer mit Verneinung.',
  }),
  dialogue('n5-amari-zenzen', 'Eine Freundin fragt nach deinen Gewohnheiten.', { name: 'ユキ', jp: 'よくテレビを見[み]ますか。', de: 'Siehst du oft fern?' }, 'Antworte: „Nein, ich sehe nicht viel (fern).“', ['いいえ、あまり見[み]ません。', 'あまり見[み]ません。', 'いいえ、テレビはあまり見[み]ません。'], {
    hint: 'あまり + 〜ません.', expl: 'Das Objekt kann in der Antwort wegfallen.',
  }),

  // n5-mou-mada
  cloze('n5-mou-mada', 'Ich habe den Brief noch nicht geschrieben.', '手紙[てがみ]は{まだ}書[か]いていません。', 'noch (nicht)', {
    hint: 'Das Gegenstück zu もう.', expl: 'まだ + 〜ていません = noch nicht getan.',
  }),
  puzzle('n5-mou-mada', 'Der Zug ist schon abgefahren.', '電車[でんしゃ]は/もう/出[で]/ました。', 'まだ', {
    hint: 'もう steht vor dem Verb.', expl: 'もう + 〜ました = schon passiert.',
  }),
  fix('n5-mou-mada', 'Ich habe die Hausaufgaben noch nicht gemacht.', '宿題[しゅくだい]は/まだ/{しませんでした。>していません。}', {
    hint: 'Der Zustand dauert bis jetzt an.', expl: '„Noch nicht“ steht mit 〜ていません, nicht mit 〜ませんでした.',
  }),
  dialogue('n5-mou-mada', 'Dein Freund möchte mit dir über einen Film reden.', { name: 'ケン', jp: 'もうあの映画[えいが]を見[み]ましたか。', de: 'Hast du den Film schon gesehen?' }, 'Antworte: „Nein, ich habe ihn noch nicht gesehen.“', ['いいえ、まだ見[み]ていません。', 'まだ見[み]ていません。', 'いいえ、まだです。'], {
    hint: 'まだ + て-Form + いません.', expl: 'Kurz geht auch いいえ、まだです.',
  }),

  // n5-noun-modifier
  cloze('n5-noun-modifier', 'Das ist das Foto, das ich gestern gemacht habe.', 'これは昨日[きのう]{撮[と]った}写真[しゃしん]です。', '撮[と]る (Vergangenheit, einfache Form)', {
    hint: 'Vor dem Nomen steht die た-Form.', expl: 'Der beschreibende Satz endet auf 撮[と]った und steht direkt vor 写真[しゃしん].',
  }),
  puzzle('n5-noun-modifier', 'Die Person, die dort Zeitung liest, ist mein Vater.', 'あそこで/新聞[しんぶん]を/読[よ]んでいる/人[ひと]は/父[ちち]です。', 'の', {
    hint: 'Erst die Beschreibung, dann 人[ひと].', expl: 'Zwischen Verb und Nomen steht kein の und kein Verbindungswort.',
  }),
  fix('n5-noun-modifier', 'Der Kuchen, den meine Mutter gebacken hat, ist lecker.', '母[はは]/{は>が}/作[つく]った/ケーキは/おいしいです。', {
    hint: 'Subjekt im Beschreibungssatz.', expl: 'Im Satz vor dem Nomen steht das Subjekt mit が.',
  }),
  dialogue('n5-noun-modifier', 'Jemand zeigt auf eine Tasche.', { name: 'ユキ', jp: 'これはどんなかばんですか。', de: 'Was ist das für eine Tasche?' }, 'Antworte: „Das ist die Tasche, die ich in Japan gekauft habe.“', ['日本[にほん]で買[か]ったかばんです。', 'これは日本[にほん]で買[か]ったかばんです。', '私[わたし]が日本[にほん]で買[か]ったかばんです。'], {
    hint: '日本[にほん]で + 買[か]った + かばん.', expl: 'Die た-Form steht direkt vor dem Nomen.',
  }),

  // n5-n-desu
  cloze('n5-n-desu', 'Warum gehst du nach Hause? – Ich habe (nämlich) eine Prüfung.', '明日[あした]、試験[しけん]がある{んです|のです}。', 'Erklärung geben', {
    hint: 'Einfache Form + …', expl: '〜んです liefert den Hintergrund: Ich habe nämlich eine Prüfung.',
  }),
  puzzle('n5-n-desu', 'Warum bist du (denn) nicht gekommen?', 'どうして/来[こ]なかった/ん/ですか。', 'ます', {
    hint: 'Einfache Form vor んですか.', expl: 'Nach どうして fragt man natürlich mit 〜んですか.',
  }),
  fix('n5-n-desu', 'Ich bin (nämlich) krank.', '病気[びょうき]/{んです。>なんです。|なのです。}', {
    hint: '病気[びょうき] ist ein Nomen.', expl: 'Nach Nomen und な-Adjektiven steht な vor んです.',
  }),
  dialogue('n5-n-desu', 'Du siehst schlecht aus. Eine Freundin macht sich Sorgen.', { name: 'ユキ', jp: 'どうしたんですか。', de: 'Was ist denn los?' }, 'Erkläre: „Ich habe Bauchschmerzen.“', ['お腹[なか]が痛[いた]いんです。', 'お腹[なか]が痛[いた]いです。'], {
    hint: 'お腹[なか]が痛[いた]い + んです.', expl: 'Auf どうしたんですか antwortet man mit 〜んです.',
  }),

  // n4-jidoushi-tadoushi
  cloze('n4-jidoushi-tadoushi', 'Das Licht ist ausgegangen.', '電気[でんき]が{消[き]えました}。', '消[き]える oder 消[け]す?', {
    hint: 'Es passiert von selbst (が).', expl: '消[き]える = ausgehen, 消[け]す = ausmachen.',
  }),
  puzzle('n4-jidoushi-tadoushi', 'Der Unterricht beginnt um neun Uhr.', '授業[じゅぎょう]/は/九時[くじ]に/始[はじ]まります。', '始[はじ]めます。', {
    hint: 'Der Unterricht beginnt von selbst.', expl: '始[はじ]まる = beginnen, 始[はじ]める = etwas anfangen.',
  }),
  fix('n4-jidoushi-tadoushi', 'Ich habe das Fenster zugemacht.', '私[わたし]は/窓[まど]を/{閉[し]まりました。>閉[し]めました。}', {
    hint: 'を zeigt: Jemand tut es.', expl: 'Mit を steht das transitive 閉[し]める.',
  }),
  dialogue('n4-jidoushi-tadoushi', 'Dein Handy ist auf den Boden gefallen.', { name: 'ケン', jp: 'どうしましたか。', de: 'Was ist passiert?' }, 'Antworte: „Ich habe mein Handy fallen lassen.“', ['携帯[けいたい]を落[お]としました。', '携帯[けいたい]を落[お]としてしまいました。'], {
    hint: '落[お]とす braucht を.', expl: '落[お]とす = fallen lassen, 落[お]ちる = fallen.',
  }),

  // n4-ku-suru
  cloze('n4-ku-suru', 'Bitte mach den Ton leiser.', '音[おと]を{小[ちい]さくして}ください。', '小[ちい]さい + する', {
    hint: 'い wird zu く.', expl: '小[ちい]さい → 小[ちい]さくする = kleiner, leiser machen.',
  }),
  puzzle('n4-ku-suru', 'Ich habe mein Zimmer sauber gemacht.', '部屋[へや]を/きれい/に/しました。', 'く', {
    hint: 'きれい ist ein な-Adjektiv.', expl: 'な-Adjektive stehen mit にする.',
  }),
  fix('n4-ku-suru', 'Ich habe mir die Haare kurz schneiden lassen (kurz gemacht).', '髪[かみ]を/{短[みじか]いに>短[みじか]く}/しました。', {
    hint: 'い-Adjektive ändern ihre Endung.', expl: '短[みじか]い → 短[みじか]くする.',
  }),
  dialogue('n4-ku-suru', 'Ihr sitzt im Restaurant und lest die Karte.', { name: 'ユキ', jp: '何[なに]にしますか。', de: 'Was nimmst du?' }, 'Antworte: „Ich nehme Ramen.“', ['ラーメンにします。', '私[わたし]はラーメンにします。'], {
    hint: 'Nomen + にします.', expl: 'Bei einer Wahl heißt 〜にする „ich nehme“.',
  }),

  // n4-naide-nakute
  cloze('n4-naide-nakute', 'Ich bin zur Arbeit gegangen, ohne den Regenschirm mitzunehmen.', '傘[かさ]を{持[も]たないで}会社[かいしゃ]へ行[い]きました。', '持[も]つ (ohne zu)', {
    hint: 'ない-Form + で.', expl: '〜ないで = ohne etwas zu tun.',
  }),
  puzzle('n4-naide-nakute', 'Ich konnte nicht zur Party kommen, das war schade.', 'パーティーに/行[い]け/なくて、/残念[ざんねん]でした。', 'ないで、', {
    hint: 'Grund für ein Gefühl.', expl: 'Vor Gefühlen und Folgen steht 〜なくて.',
  }),
  fix('n4-naide-nakute', 'Ich bin schlafen gegangen, ohne das Licht auszumachen.', '電気[でんき]を/{消[け]さなくて>消[け]さないで}/寝[ね]ました。', {
    hint: '„ohne zu“, kein Grund.', expl: 'Begleitumstand → 〜ないで.',
  }),
  translate('n4-naide-nakute', 'Ich bin hinausgegangen, ohne zu frühstücken.', ['朝[あさ]ごはんを食[た]べないで出[で]かけました。', '朝[あさ]ごはんを食[た]べずに出[で]かけました。', '朝[あさ]ごはんを食[た]べないで出[で]ました。'], {
    hint: '食[た]べない + で.', expl: 'Schriftlich gibt es auch 〜ずに mit derselben Bedeutung.',
  }),

  // n4-made-ni
  cloze('n4-made-ni', 'Bitte komm bis zehn Uhr nach Hause.', '十時[じゅうじ]{までに}帰[かえ]ってください。', 'bis spätestens', {
    hint: 'Eine Frist.', expl: 'Einmaliges Ereignis vor einer Frist → までに.',
  }),
  puzzle('n4-made-ni', 'Ich möchte aufräumen, bevor die Gäste kommen.', 'お客[きゃく]さんが/来[く]る/までに/片付[かたづ]けたいです。', 'まで', {
    hint: 'Grundform + までに.', expl: 'Vor までに kann auch ein ganzer Satz stehen.',
  }),
  fix('n4-made-ni', 'Bitte gib das Buch bis Montag zurück.', '月曜日[げつようび]/{まで>までに}/本[ほん]を/返[かえ]してください。', {
    hint: 'Frist oder Dauer?', expl: '返[かえ]す passiert einmal vor der Frist, darum までに.',
  }),
  dialogue('n4-made-ni', 'Im Büro bekommst du eine Aufgabe.', { name: '課長[かちょう]', jp: 'いつまでにできますか。', de: 'Bis wann schaffst du es?' }, 'Antworte: „Ich schaffe es bis morgen.“', ['明日[あした]までにできます。', '明日[あした]までにします。'], {
    hint: '明日[あした] + までに.', expl: 'までに nennt die Frist.',
  }),

  // n4-aida
  cloze('n4-aida', 'Während meine Mutter kochte, habe ich die Hausaufgaben gemacht.', '母[はは]が料理[りょうり]をしている{間[あいだ]に}、宿題[しゅくだい]をしました。', 'irgendwann während', {
    hint: 'Einmaliges Ereignis in dieser Zeit.', expl: 'Mit に: Es passiert irgendwann innerhalb der Zeit.',
  }),
  puzzle('n4-aida', 'Während ich nicht da war, kam ein Freund.', '私[わたし]が/いない/間[あいだ]に、/友達[ともだち]が/来[き]ました。', 'ながら、', {
    hint: 'Zwei verschiedene Personen.', expl: '〜ながら geht nur, wenn dieselbe Person beides tut.',
  }),
  fix('n4-aida', 'Ich war die ganzen Ferien über in Deutschland.', '休[やす]み/{間[あいだ]>の間[あいだ]}/、ずっと/ドイツに/いました。', {
    hint: 'Nomen brauchen eine Partikel davor.', expl: 'Nomen + の + 間[あいだ].',
  }),
  translate('n4-aida', 'Während das Kind schläft, putze ich.', ['子[こ]どもが寝[ね]ている間[あいだ]に掃除[そうじ]をします。', '子[こ]どもが寝[ね]ている間[あいだ]に掃除[そうじ]します。', '子供[こども]が寝[ね]ている間[あいだ]に掃除[そうじ]をします。', '子供[こども]が寝[ね]ている間[あいだ]に掃除[そうじ]します。'], {
    hint: '寝[ね]ている + 間[あいだ]に.', expl: 'Die Dauer steht mit 〜ている.',
  }),

  // n4-mama
  cloze('n4-mama', 'Ich bin mit eingeschaltetem Fernseher eingeschlafen.', 'テレビをつけた{まま}寝[ね]てしまいました。', 'unverändert lassen', {
    hint: 'た-Form + …', expl: 'つけたまま = eingeschaltet gelassen.',
  }),
  puzzle('n4-mama', 'Er ist mit Schuhen ins Zimmer gegangen.', '彼[かれ]は/靴[くつ]を/はいた/まま/部屋[へや]に/入[はい]りました。', 'ながら', {
    hint: 'Der Zustand bleibt bestehen.', expl: 'はいたまま = angezogen gelassen.',
  }),
  fix('n4-mama', 'Ich habe das Fenster offen gelassen und bin ausgegangen.', '窓[まど]を/{開[あ]ける>開[あ]けた}/まま/出[で]かけました。', {
    hint: 'Welche Form steht vor まま?', expl: 'Vor まま steht die た-Form.',
  }),
  translate('n4-mama', 'Bitte lassen Sie es so, wie es ist.', ['そのままにしてください。', 'そのままにしておいてください。'], {
    hint: 'その + まま + にする.', expl: 'そのまま ist eine feste Wendung: „genau so“.',
  }),

  // n4-baai
  cloze('n4-baai', 'Falls Sie nicht kommen können, rufen Sie bitte an.', '来[こ]られない{場合[ばあい]は}、電話[でんわ]してください。', 'im Fall, dass', {
    hint: 'Sachliche Regel.', expl: 'ない-Form + 場合[ばあい]は.',
  }),
  puzzle('n4-baai', 'Im Brandfall benutzen Sie bitte die Treppe.', '火事[かじ]/の/場合[ばあい]は、/階段[かいだん]を/使[つか]ってください。', 'な', {
    hint: 'Nomen + の.', expl: 'Vor 場合[ばあい] steht bei Nomen の.',
  }),
  fix('n4-baai', 'Wenn es nötig ist, sagen Sie bitte Bescheid.', '{必要[ひつよう]の>必要[ひつよう]な}/場合[ばあい]は/言[い]ってください。', {
    hint: '必要[ひつよう] ist hier ein な-Adjektiv.', expl: 'な-Adjektiv + な + 場合[ばあい]は.',
  }),
  translate('n4-baai', 'Bei Regen findet das Spiel nicht statt.', ['雨[あめ]の場合[ばあい]は、試合[しあい]はありません。', '雨[あめ]の場合[ばあい]、試合[しあい]はありません。', '雨[あめ]の場合[ばあい]は、試合[しあい]がありません。', '雨[あめ]の場合[ばあい]は、試合[しあい]は中止[ちゅうし]です。'], {
    hint: '雨[あめ] + の + 場合[ばあい]は.', expl: 'So steht es typisch auf Aushängen.',
  }),

  // n4-te-iku-kuru
  cloze('n4-te-iku-kuru', 'Ich gehe kurz Brot kaufen und komme wieder.', 'ちょっとパンを買[か]って{きます}。', 'hingehen und wiederkommen', {
    hint: 'Du kommst zurück.', expl: '〜てくる = etwas tun und wieder herkommen.',
  }),
  puzzle('n4-te-iku-kuru', 'Es ist allmählich warm geworden.', 'だんだん/暖[あたた]かく/なって/きました。', 'いきました。', {
    hint: 'Entwicklung bis jetzt.', expl: '〜てきました: Veränderung, die bis jetzt reicht.',
  }),
  fix('n4-te-iku-kuru', 'Zur Party nehme ich Wein mit (dorthin).', 'パーティーに/ワインを/持[も]って/{きます。>いきます。|行[い]きます。}', {
    hint: 'Weg vom Sprecher.', expl: 'Vom Sprecher weg → 〜ていく.',
  }),
  dialogue('n4-te-iku-kuru', 'Dein Mitbewohner steht mit Jacke an der Tür.', { name: 'ケン', jp: 'どこへ行[い]くんですか。', de: 'Wo gehst du denn hin?' }, 'Antworte: „Ich gehe Getränke kaufen (und komme wieder).“', ['飲[の]み物[もの]を買[か]ってきます。', '飲[の]み物[もの]を買[か]いに行[い]ってきます。'], {
    hint: '買[か]って + きます.', expl: 'きます zeigt, dass du zurückkommst.',
  }),

  // n4-hajimeru-owaru
  cloze('n4-hajimeru-owaru', 'Ich habe das Buch zu Ende gelesen.', '本[ほん]を{読[よ]み終[お]わりました|読[よ]み終[お]えました}。', '読[よ]む + 終[お]わる', {
    hint: 'ます-Stamm + 終[お]わる.', expl: '読[よ]み + 終[お]わる = zu Ende lesen.',
  }),
  puzzle('n4-hajimeru-owaru', 'Das Baby fing plötzlich an zu weinen.', '赤[あか]ちゃんが/急[きゅう]に/泣[な]き/出[だ]しました。', '終[お]わりました。', {
    hint: 'Plötzlicher Beginn.', expl: '〜出[だ]す: plötzlich anfangen.',
  }),
  fix('n4-hajimeru-owaru', 'Ich habe letztes Jahr angefangen, Klavier zu lernen.', '去年[きょねん]、/ピアノを/{習[なら]って>習[なら]い}/始[はじ]めました。', {
    hint: 'Welche Form steht vor 始[はじ]める?', expl: 'ます-Stamm, nicht て-Form.',
  }),
  translate('n4-hajimeru-owaru', 'Es regnete drei Tage lang weiter.', ['雨[あめ]が三日間[みっかかん]降[ふ]り続[つづ]けました。', '三日間[みっかかん]雨[あめ]が降[ふ]り続[つづ]けました。', '雨[あめ]は三日間[みっかかん]降[ふ]り続[つづ]けました。', '雨[あめ]が三日間[みっかかん]降[ふ]り続[つづ]きました。', '三日間[みっかかん]雨[あめ]が降[ふ]り続[つづ]きました。'], {
    hint: '降[ふ]り + 続[つづ]ける.', expl: 'Bei Regen und Schnee sagt man auch 降[ふ]り続[つづ]く.',
  }),

  // n4-kata
  cloze('n4-kata', 'Bitte zeig mir, wie man Essstäbchen benutzt.', 'はしの{使[つか]い方[かた]}を教[おし]えてください。', '使[つか]う + 方[かた]', {
    hint: 'ます-Stamm + 方[かた].', expl: '使[つか]い方[かた] = die Art, wie man etwas benutzt.',
  }),
  puzzle('n4-kata', 'Ich weiß nicht, wie man diesen Kuchen backt.', 'この/ケーキ/の/作[つく]り方[かた]が/分[わ]かりません。', 'を', {
    hint: 'Aus を wird の.', expl: 'ケーキを作[つく]る → ケーキの作[つく]り方[かた].',
  }),
  fix('n4-kata', 'Wie schreibt man dieses Kanji?', 'この/漢字[かんじ]/{を>の}/書[か]き方[かた]は/何[なん]ですか。', {
    hint: '書[か]き方[かた] ist ein Nomen.', expl: 'Zwei Nomen verbindet の.',
  }),
  dialogue('n4-kata', 'Ein Tourist steht vor dem Automaten.', { name: '観光客[かんこうきゃく]', jp: 'すみません、切符[きっぷ]の買[か]い方[かた]が分[わ]かりますか。', de: 'Entschuldigung, wissen Sie, wie man die Fahrkarte kauft?' }, 'Antworte: „Ja, ich zeige Ihnen, wie man sie kauft.“', ['はい、買[か]い方[かた]を教[おし]えます。', 'はい、買[か]い方[かた]をお教[おし]えします。', '買[か]い方[かた]を教[おし]えます。'], {
    hint: '買[か]い方[かた]を教[おし]える.', expl: '〜方[かた] ist ein Nomen und kann Objekt mit を sein.',
  }),

  // n4-toka-sa
  cloze('n4-toka-sa', 'Wie hoch ist dieser Berg? (die Höhe)', 'この山[やま]の{高[たか]さ}はどのくらいですか。', '高[たか]い als Nomen', {
    hint: 'い fällt weg.', expl: '高[たか]い → 高[たか]さ (Höhe).',
  }),
  puzzle('n4-toka-sa', 'Ich mag zum Beispiel Sushi oder Tempura.', 'すし/とか/天[てん]ぷら/とかが/好[す]きです。', 'も', {
    hint: 'Beispiele aufzählen.', expl: 'A とか B とか nennt Beispiele.',
  }),
  fix('n4-toka-sa', 'Die Schwere dieser Tasche beträgt fünf Kilo.', 'この/かばんの/{重[おも]いさ>重[おも]さ}/は/五[ご]キロです。', {
    hint: 'Was passiert mit dem い?', expl: '重[おも]い → 重[おも]さ (Gewicht).',
  }),
  translate('n4-toka-sa', 'Ich bin froh, dass ich nach Japan gekommen bin.', ['日本[にほん]に来[き]てよかったです。', '日本[にほん]に来[き]て良[よ]かったです。'], {
    hint: 'て-Form + よかったです.', expl: '〜てよかった = gut, dass …',
  }),

  // n4-ga-suru
  cloze('n4-ga-suru', 'Es riecht gut.', 'いい匂[にお]い{がします}。', 'wahrnehmen', {
    hint: 'Partikel + する.', expl: 'Gerüche stehen mit がする.',
  }),
  puzzle('n4-ga-suru', 'Draußen ist die Stimme eines Kindes zu hören.', '外[そと]で/子[こ]どもの/声[こえ]/が/します。', 'を', {
    hint: 'Nicht を.', expl: '声[こえ]がする = eine Stimme ist zu hören.',
  }),
  fix('n4-ga-suru', 'Dieser Kaffee schmeckt seltsam.', 'このコーヒーは/変[へん]な/味[あじ]/{をします。>がします。}', {
    hint: 'Wahrnehmung.', expl: '味[あじ]がする = nach etwas schmecken.',
  }),
  translate('n4-ga-suru', 'Da war ein seltsames Geräusch.', ['変[へん]な音[おと]がしました。', 'おかしい音[おと]がしました。', 'おかしな音[おと]がしました。'], {
    hint: '音[おと] + がする.', expl: '変[へん] ist ein な-Adjektiv.',
  }),

  // n4-ni-tsuite
  cloze('n4-ni-tsuite', 'Ich habe einen Aufsatz über meine Familie geschrieben.', '家族[かぞく]{について}作文[さくぶん]を書[か]きました。', 'über (Thema)', {
    hint: 'Nomen + …', expl: '〜について nennt das Thema.',
  }),
  puzzle('n4-ni-tsuite', 'Lasst uns über die Reise sprechen.', '旅行[りょこう]/に/ついて/話[はな]しましょう。', 'を', {
    hint: 'に gehört dazu.', expl: '〜について話[はな]す = über etwas sprechen.',
  }),
  fix('n4-ni-tsuite', 'Das ist ein Buch über die japanische Geschichte.', 'これは/日本[にほん]の歴史[れきし]/{について>についての}/本[ほん]です。', {
    hint: 'Danach folgt ein Nomen.', expl: 'Vor einem Nomen heißt es についての.',
  }),
  translate('n4-ni-tsuite', 'Ich denke über die Zukunft nach.', ['将来[しょうらい]について考[かんが]えています。', '将来[しょうらい]について考[かんが]えます。', '将来[しょうらい]のことについて考[かんが]えています。'], {
    hint: '将来[しょうらい] + について + 考[かんが]える.', expl: 'Eine gerade laufende Überlegung steht mit 〜ています.',
  }),

  // n4-you-ni-mitai-ni
  cloze('n4-you-ni-mitai-ni', 'Er schwimmt wie ein Fisch.', '彼[かれ]は魚[さかな]の{ように}泳[およ]ぎます。', 'so wie', {
    hint: 'Nomen + の + …', expl: 'のように vor einem Verb.',
  }),
  puzzle('n4-you-ni-mitai-ni', 'Heute ist es heiß wie im Sommer.', '今日[きょう]は/夏[なつ]/みたいに/暑[あつ]いです。', 'の', {
    hint: 'みたい braucht kein の.', expl: 'Nomen + みたいに, ohne の.',
  }),
  fix('n4-you-ni-mitai-ni', 'Das ist eine Geschichte wie ein Traum.', '夢[ゆめ]の/{ように>ような}/話[はなし]です。', {
    hint: 'Danach folgt ein Nomen.', expl: 'Vor Nomen steht ような.',
  }),
  translate('n4-you-ni-mitai-ni', 'Sie spricht wie eine Lehrerin.', ['彼女[かのじょ]は先生[せんせい]のように話[はな]します。', '彼女[かのじょ]は先生[せんせい]みたいに話[はな]します。'], {
    hint: '先生[せんせい] + のように.', expl: 'Beide Formen sind richtig, みたいに ist lockerer.',
  }),

  // n4-ru-koto-ga-aru
  cloze('n4-ru-koto-ga-aru', 'Es kommt vor, dass der Zug sich verspätet.', '電車[でんしゃ]が遅[おく]れる{ことがあります}。', 'es kommt vor', {
    hint: 'Grundform + …', expl: 'Grundform + ことがある = manchmal.',
  }),
  puzzle('n4-ru-koto-ga-aru', 'Manchmal gehe ich zu Fuß zur Firma.', '時々[ときどき]、/会社[かいしゃ]まで/歩[ある]いて/行[い]く/ことが/あります。', '行[い]った', {
    hint: 'Keine Erfahrung, sondern Gewohnheit.', expl: 'Mit 行[い]った wäre es „ich bin schon einmal gegangen“.',
  }),
  fix('n4-ru-koto-ga-aru', 'Manchmal vergesse ich Namen.', '時々[ときどき]、/名前[なまえ]を/{忘[わす]れた>忘[わす]れる}/ことがあります。', {
    hint: 'Es passiert immer wieder.', expl: 'Für „manchmal“ steht die Grundform.',
  }),
  dialogue('n4-ru-koto-ga-aru', 'Jemand fragt nach deinen Essgewohnheiten.', { name: 'ユキ', jp: '毎朝[まいあさ]、朝[あさ]ごはんを食[た]べますか。', de: 'Frühstückst du jeden Morgen?' }, 'Antworte: „Es kommt vor, dass ich nicht esse.“', ['食[た]べないことがあります。', '時々[ときどき]食[た]べないことがあります。', '食[た]べないこともあります。', '朝[あさ]ごはんを食[た]べないことがあります。'], {
    hint: '食[た]べない + ことがある.', expl: 'Auch die ない-Form ist möglich.',
  }),

  // n4-hazu-ga-nai
  cloze('n4-hazu-ga-nai', 'Er ist im Ausland. Er kann nicht hier sein.', '彼[かれ]は外国[がいこく]にいます。ここにいる{はずがありません|はずがないです|はずはありません}。', 'kann nicht sein', {
    hint: 'はず + verneint.', expl: 'Klarer Grund → 〜はずがない.',
  }),
  puzzle('n4-hazu-ga-nai', 'So ein teures Auto kann ich unmöglich kaufen.', 'こんなに/高[たか]い/車[くるま]が/買[か]える/はずが/ありません。', 'つもりが', {
    hint: 'Einfache Form + はず.', expl: '買[か]えるはずがない = kann ich unmöglich kaufen.',
  }),
  fix('n4-hazu-ga-nai', 'Die Prüfung kann nicht einfach sein.', '試験[しけん]が/{簡単[かんたん]の>簡単[かんたん]な}/はずがありません。', {
    hint: 'な-Adjektiv vor はず.', expl: 'な-Adjektiv + な + はず.',
  }),
  translate('n4-hazu-ga-nai', 'Es kann nicht sein, dass sie das nicht weiß.', ['彼女[かのじょ]が知[し]らないはずがありません。', '彼女[かのじょ]がそれを知[し]らないはずがありません。', '彼女[かのじょ]が知[し]らないはずがないです。', '彼女[かのじょ]がそれを知[し]らないはずがないです。', '彼女[かのじょ]が知[し]らないはずはありません。'], {
    hint: '知[し]らない + はずがない.', expl: 'Zwei Verneinungen: Sie weiß es bestimmt.',
  }),

  // n4-te-hoshii
  cloze('n4-te-hoshii', 'Ich möchte, dass du mir hilfst.', '手伝[てつだ]って{ほしい}です。', 'wollen, dass jemand …', {
    hint: 'て-Form + …', expl: 'Wunsch an eine andere Person → 〜てほしい.',
  }),
  puzzle('n4-te-hoshii', 'Ich möchte, dass der Lehrer langsam spricht.', '先生[せんせい]/に/ゆっくり/話[はな]して/ほしいです。', 'を', {
    hint: 'Die Person steht mit に.', expl: 'Person + に + て-Form + ほしい.',
  }),
  fix('n4-te-hoshii', 'Ich möchte, dass du nicht rauchst.', 'たばこを/{吸[す]わなくて>吸[す]わないで}/ほしいです。', {
    hint: 'Verneinter Wunsch.', expl: 'Verneinung: 〜ないでほしい.',
  }),
  dialogue('n4-te-hoshii', 'Deine Mitbewohnerin bietet Hilfe an.', { name: 'ユキ', jp: '何[なに]かしましょうか。', de: 'Soll ich etwas tun?' }, 'Antworte: „Ich möchte, dass du das Zimmer putzt.“', ['部屋[へや]を掃除[そうじ]してほしいです。', '部屋[へや]の掃除[そうじ]をしてほしいです。'], {
    hint: '掃除[そうじ]して + ほしい.', expl: 'Die Person ist klar und fällt weg.',
  }),

  // n4-tara-dou
  cloze('n4-tara-dou', 'Wie wäre es, wenn du dich ein wenig ausruhst?', '少[すこ]し{休[やす]んだら}どうですか。', '休[やす]む (Vorschlag)', {
    hint: 'た-Form + ら.', expl: '休[やす]んだらどうですか = wie wäre es mit einer Pause?',
  }),
  puzzle('n4-tara-dou', 'Wen soll ich fragen?', '誰[だれ]に/聞[き]いたら/いい/ですか。', 'どう', {
    hint: 'Um Rat fragen.', expl: 'Fragewort + 〜たらいいですか.',
  }),
  fix('n4-tara-dou', 'Wie wäre es, zum Arzt zu gehen?', '病院[びょういん]へ/{行[い]くら>行[い]ったら}/どうですか。', {
    hint: 'Welche Form steht vor ら?', expl: 'た-Form + ら: 行[い]ったら.',
  }),
  dialogue('n4-tara-dou', 'Ein Freund hat Fieber.', { name: 'ケン', jp: '熱[ねつ]があるんです。', de: 'Ich habe Fieber.' }, 'Schlage vor: „Wie wäre es, wenn du nach Hause gehst?“', ['家[いえ]に帰[かえ]ったらどうですか。', 'うちに帰[かえ]ったらどうですか。', '帰[かえ]ったらどうですか。'], {
    hint: '帰[かえ]る → 帰[かえ]ったら.', expl: 'Unter Freunden auch kurz: 帰[かえ]ったら?',
  }),

  // n4-yotei-hitsuyou
  cloze('n4-yotei-hitsuyou', 'Es ist geplant, dass das Flugzeug um drei Uhr ankommt.', '飛行機[ひこうき]は三時[さんじ]に着[つ]く{予定[よてい]}です。', 'geplant', {
    hint: 'Steht im Fahrplan.', expl: 'Grundform + 予定[よてい]です.',
  }),
  puzzle('n4-yotei-hitsuyou', 'Es ist nicht nötig, sich zu beeilen.', '急[いそ]ぐ/必要[ひつよう]/は/ありません。', 'を', {
    hint: 'Verneint mit は.', expl: '〜必要[ひつよう]はない = ist nicht nötig.',
  }),
  fix('n4-yotei-hitsuyou', 'Morgen ist eine Besprechung geplant.', '明日[あした]は/会議[かいぎ]/{予定[よてい]です。>の予定[よてい]です。}', {
    hint: '会議[かいぎ] ist ein Nomen.', expl: 'Nomen + の + 予定[よてい]です.',
  }),
  dialogue('n4-yotei-hitsuyou', 'Es geht um den Sommer.', { name: 'ケン', jp: '夏休[なつやす]みはどうしますか。', de: 'Was machst du in den Sommerferien?' }, 'Antworte: „Ich habe geplant, nach Japan zu fahren.“', ['日本[にほん]へ行[い]く予定[よてい]です。', '日本[にほん]に旅行[りょこう]する予定[よてい]です。'], {
    hint: '行[い]く + 予定[よてい]です.', expl: 'Ein fester Plan steht mit 予定[よてい].',
  }),

  // n4-nasai
  cloze('n4-nasai', 'Räum dein Zimmer auf! (Mutter zum Kind)', '部屋[へや]を{片付[かたづ]けなさい}。', '片付[かたづ]ける + なさい', {
    hint: 'ます-Stamm + なさい.', expl: 'So sprechen Eltern und Lehrer.',
  }),
  puzzle('n4-nasai', 'Hier nicht parken! (Schild)', 'ここに/車[くるま]を/止[と]める/な。', 'ない。', {
    hint: 'Grundform + ein Zeichen.', expl: 'Grundform + な = Verbot.',
  }),
  fix('n4-nasai', 'Lauf schnell! (Befehlsform)', '早[はや]く/{走[はし]ろ。>走[はし]れ。}', {
    hint: '走[はし]る ist ein Godan-Verb.', expl: 'Godan: u → e. Also 走[はし]れ, nicht 走[はし]ろ.',
  }),
  translate('n4-nasai', 'Iss dein Gemüse! (Vater zum Kind, mit なさい)', ['野菜[やさい]を食[た]べなさい。'], {
    hint: '食[た]べ + なさい.', expl: 'ます-Stamm + なさい.',
  }),

  // n4-o-kudasai
  cloze('n4-o-kudasai', 'Bitte setzen Sie sich hierhin. (höflich)', 'こちらに{お座[すわ]り}ください。', '座[すわ]る (höflich)', {
    hint: 'お + ます-Stamm.', expl: 'お座[すわ]りください ist höflicher als 座[すわ]ってください.',
  }),
  puzzle('n4-o-kudasai', 'Bitte benutzen Sie diesen Aufzug.', 'この/エレベーターを/ご利用[りよう]/ください。', 'お使[つか]って', {
    hint: 'ご + Nomen + ください.', expl: 'する-Verben meist mit ご.',
  }),
  fix('n4-o-kudasai', 'Bitte warten Sie hier.', 'ここで/{お待[ま]って>お待[ま]ち}/ください。', {
    hint: 'Nicht die て-Form.', expl: 'お + ます-Stamm: お待[ま]ちください.',
  }),
  translate('n4-o-kudasai', 'Bitte schreiben Sie Ihren Namen. (höflich mit お〜ください)', ['お名前[なまえ]をお書[か]きください。', '名前[なまえ]をお書[か]きください。'], {
    hint: 'お書[か]き + ください.', expl: 'Auch das Nomen bekommt gern ein お: お名前[なまえ].',
  }),

  // n4-kudasaru-itadaku
  cloze('n4-kudasaru-itadaku', 'Der Lehrer hat mir dieses Buch geschenkt.', '先生[せんせい]がこの本[ほん]を{くださいました}。', 'くれる (respektvoll)', {
    hint: 'Der Lehrer ist Subjekt (が).', expl: 'くださる ist das respektvolle くれる.',
  }),
  puzzle('n4-kudasaru-itadaku', 'Ich habe vom Firmenchef einen Brief bekommen.', '社長[しゃちょう]/に/手紙[てがみ]を/いただきました。', 'くださいました。', {
    hint: 'Ich bekomme (に).', expl: 'いただく ist das bescheidene もらう.',
  }),
  fix('n4-kudasaru-itadaku', 'Ich habe dem Lehrer Blumen gegeben.', '先生[せんせい]に/花[はな]を/{くださいました。>差[さ]し上[あ]げました。}', {
    hint: 'Ich gebe etwas nach oben.', expl: 'Selbst geben, bescheiden → 差[さ]し上[あ]げる.',
  }),
  translate('n4-kudasaru-itadaku', 'Der Lehrer hat mir Japanisch beigebracht. (mit くださる)', ['先生[せんせい]が日本語[にほんご]を教[おし]えてくださいました。', '先生[せんせい]が私[わたし]に日本語[にほんご]を教[おし]えてくださいました。', '先生[せんせい]は日本語[にほんご]を教[おし]えてくださいました。'], {
    hint: '教[おし]えて + くださいました.', expl: 'Wie 〜てくれる, nur respektvoll.',
  }),
];
