import { definePoint, GeneratorPoint } from './generatorBankTypes';

/** Sentences for the points of `grammarJlpt.ts`. See `generatorBankTypes.ts` for the notation. */
export const GENERATOR_JLPT: Record<string, GeneratorPoint> = {
  // ------------------------------------------------------------------ N5
  'n5-ne-yo': definePoint(
    { use: 'ね oder よ', cue: 'ね oder よ?', hint: 'ね = beide wissen es, „nicht wahr?“ · よ = neue Information für den anderen.', explanation: 'ね sucht Zustimmung, よ weist auf etwas Neues hin: {s}', distractor: 'か。' },
    [
      ['Heute ist es heiß, nicht wahr?', '今日[きょう]は/暑[あつ]い/です/{ね}。'],
      ['Diese Blumen sind schön, nicht wahr?', 'この/花[はな]は/きれい/です/{ね}。'],
      ['Der Film war interessant, nicht wahr?', '映画[えいが]は/面白[おもしろ]かった/です/{ね}。'],
      ['Vorsicht, das ist gefährlich! (Hinweis)', 'それは/危[あぶ]ない/です/{よ}。'],
      ['Übrigens, der Bus kommt schon! (Hinweis)', 'もう/バスが/来[き]ます/{よ}。'],
      ['Du hast deinen Schirm vergessen! (Hinweis)', '傘[かさ]を/忘[わす]れました/{よ}。'],
    ],
  ),
  'n5-wo-kudasai': definePoint(
    { use: 'ください', cue: 'verlangen („bitte“)', hint: 'Nomen + を (+ Menge) + ください.', explanation: 'Eine Sache verlangt man mit 〜をください: {s}', distractor: 'が' },
    [
      ['Diesen Regenschirm, bitte.', 'この/傘[かさ]/を/{ください}。'],
      ['Zwei Kaffee, bitte.', 'コーヒー/を/二[ふた]つ/{ください}。'],
      ['Fünf Äpfel, bitte.', 'りんご/を/五[いつ]つ/{ください}。'],
      ['Drei Fahrkarten, bitte.', '切符[きっぷ]/を/三枚[さんまい]/{ください}。'],
      ['Kaltes Wasser, bitte.', '冷[つめ]たい/水[みず]/を/{ください}。'],
      ['Brot und Eier, bitte.', 'パン/と/卵[たまご]/を/{ください}。'],
    ],
  ),
  'n5-counters': definePoint(
    { cue: 'Zahl + Zählwort', hint: '枚[まい] flach · 本[ほん] lang · 匹[ひき] kleine Tiere · 冊[さつ] Bücher · 台[だい] Maschinen · 人[にん] Personen · 回[かい] …-mal.', explanation: 'Das Zählwort richtet sich nach der Sache: {s}', distractor: '三[さん]番[ばん]' },
    [
      ['Ich habe zwei Briefmarken gekauft.', '切手[きって]を/{二枚[にまい]}/買[か]いました。', 'zwei (Briefmarken)'],
      ['Da sind drei Hunde.', '犬[いぬ]が/{三匹[さんびき]}/います。', 'drei (Hunde)'],
      ['Ich habe fünf Bücher gelesen.', '本[ほん]を/{五冊[ごさつ]}/読[よ]みました。', 'fünf (Bücher)'],
      ['Da stehen zwei Autos.', '車[くるま]が/{二台[にだい]}/あります。', 'zwei (Autos)'],
      ['Ich habe drei Bleistifte.', '鉛筆[えんぴつ]が/{三本[さんぼん]}/あります。', 'drei (Bleistifte)'],
      ['Ich habe zwei Kinder.', '子[こ]どもが/{二人[ふたり]}/います。', 'zwei (Personen)'],
      ['Ich lerne dreimal pro Woche.', '一週間[いっしゅうかん]に/{三回[さんかい]}/勉強[べんきょう]します。', 'dreimal'],
    ],
  ),
  'n5-amari-zenzen': definePoint(
    { cue: 'nicht besonders / überhaupt nicht', hint: 'あまり = nicht besonders · 全然[ぜんぜん] = überhaupt nicht · beide mit Verneinung.', explanation: 'あまり und 全然[ぜんぜん] stehen mit Verneinung: {s}', distractor: 'とても' },
    [
      ['Ich esse nicht viel Fleisch.', '肉[にく]は/{あまり}/食[た]べません。', 'nicht viel'],
      ['Dieses Zimmer ist nicht besonders groß.', 'この部屋[へや]は/{あまり}/大[おお]きくないです。', 'nicht besonders'],
      ['Ich verstehe überhaupt kein Chinesisch.', '中国語[ちゅうごくご]は/{全然[ぜんぜん]}/分[わ]かりません。', 'überhaupt nicht'],
      ['Ich habe überhaupt kein Geld.', 'お金[かね]が/{全然[ぜんぜん]}/ありません。', 'überhaupt nicht'],
      ['Ich gehe nicht oft ins Kino.', '映画館[えいがかん]へは/{あまり}/行[い]きません。', 'nicht oft'],
      ['Die Prüfung war überhaupt nicht schwer.', '試験[しけん]は/{全然[ぜんぜん]}/難[むずか]しくなかったです。', 'überhaupt nicht'],
    ],
  ),
  'n5-mou-mada': definePoint(
    { use: 'もう oder まだ', cue: 'schon oder noch nicht?', hint: 'もう + 〜ました = schon · まだ + 〜ていません = noch nicht.', explanation: '„Schon“ ist もう + 〜ました, „noch nicht“ ist まだ + 〜ていません: {s}', distractor: 'とても' },
    [
      ['Ich habe die Hausaufgaben schon gemacht.', '宿題[しゅくだい]は/{もう}/しました。'],
      ['Ich habe noch nicht gegessen.', 'ごはんを/{まだ}/食[た]べていません。'],
      ['Mein Freund ist schon nach Hause gegangen.', '友達[ともだち]は/{もう}/帰[かえ]りました。'],
      ['Der Bus ist noch nicht gekommen.', 'バスは/{まだ}/来[き]ていません。'],
      ['Ich habe die Fahrkarten schon gekauft.', '切符[きっぷ]は/{もう}/買[か]いました。'],
      ['Ich habe das Buch noch nicht gelesen.', 'その本[ほん]は/{まだ}/読[よ]んでいません。'],
    ],
  ),
  'n5-noun-modifier': definePoint(
    { cue: 'einfache Form vor dem Nomen', hint: 'Einfache Form (〜る, 〜た, 〜ている) direkt vor das Nomen, ohne の.', explanation: 'Die Beschreibung mit {b} steht in der einfachen Form direkt vor dem Nomen: {s}', distractor: 'の' },
    [
      ['Das ist das Buch, das ich gestern gekauft habe.', 'これは/昨日[きのう]/{買[か]った}/本[ほん]です。', '買[か]う'],
      ['Die Person, die dort sitzt, ist Lehrer.', 'あそこに/{座[すわ]っている}/人[ひと]は/先生[せんせい]です。', '座[すわ]る'],
      ['Ich mag das Essen, das meine Mutter kocht.', '母[はは]が/{作[つく]る}/料理[りょうり]が/好[す]きです。', '作[つく]る'],
      ['Das ist das Foto, das ich in Kyoto gemacht habe.', 'これは/京都[きょうと]で/{撮[と]った}/写真[しゃしん]です。', '撮[と]る'],
      ['Der Zug, der nach Tokio fährt, ist dieser.', '東京[とうきょう]へ/{行[い]く}/電車[でんしゃ]は/これです。', '行[い]く'],
      ['Wer ist die Person, die gestern gekommen ist?', '昨日[きのう]/{来[き]た}/人[ひと]は/誰[だれ]ですか。', '来[く]る'],
    ],
  ),
  'n5-n-desu': definePoint(
    { use: 'んです', cue: 'erklären (〜んです)', hint: 'Einfache Form + んです · Nomen und な-Adjektiv + なんです.', explanation: '〜んです erklärt den Hintergrund: {s}', distractor: 'ます。' },
    [
      ['Ich habe nämlich keine Zeit.', '時間[じかん]が/{ないんです|ないのです}。', 'ない'],
      ['Ich habe nämlich Kopfschmerzen.', '頭[あたま]が/{痛[いた]いんです|痛[いた]いのです}。', '痛[いた]い'],
      ['Heute ist nämlich mein Geburtstag.', '今日[きょう]は/{誕生日[たんじょうび]なんです|誕生日[たんじょうび]なのです}。', '誕生日[たんじょうび]'],
      ['Ich habe nämlich meinen Geldbeutel verloren.', '財布[さいふ]を/{なくしたんです|なくしたのです}。', 'なくす (Vergangenheit)'],
      ['Morgen fahre ich nämlich nach Japan.', '明日[あした]/日本[にほん]へ/{行[い]くんです|行[い]くのです}。', '行[い]く'],
      ['Ich mag nämlich Katzen.', '猫[ねこ]が/{好[す]きなんです|好[す]きなのです}。', '好[す]き'],
    ],
  ),

  // ------------------------------------------------------------------ N4
  'n4-jidoushi-tadoushi': definePoint(
    { cue: 'von selbst (が) oder durch jemanden (を)?', hint: 'が + intransitiv (開[あ]く, 閉[し]まる, 始[はじ]まる) · を + transitiv (開[あ]ける, 閉[し]める, 始[はじ]める).', explanation: 'が verlangt das intransitive, を das transitive Verb: {s}', distractor: 'で' },
    [
      ['Die Tür ging auf.', 'ドア/が/{開[あ]きました}。', '開[あ]く / 開[あ]ける'],
      ['Ich habe die Tür aufgemacht.', '私[わたし]は/ドア/を/{開[あ]けました}。', '開[あ]く / 開[あ]ける'],
      ['Das Geschäft hat geschlossen (ist zu).', '店[みせ]/が/{閉[し]まりました}。', '閉[し]まる / 閉[し]める'],
      ['Ich habe das Licht angemacht.', '私[わたし]は/電気[でんき]/を/{つけました}。', 'つく / つける'],
      ['Die Besprechung hat begonnen.', '会議[かいぎ]/が/{始[はじ]まりました}。', '始[はじ]まる / 始[はじ]める'],
      ['Mein Geldbeutel ist heruntergefallen.', '財布[さいふ]/が/{落[お]ちました}。', '落[お]ちる / 落[お]とす'],
      ['Mein Vater hat das Auto angehalten.', '父[ちち]は/車[くるま]/を/{止[と]めました}。', '止[と]まる / 止[と]める'],
    ],
  ),
  'n4-ku-suru': definePoint(
    { cue: 'so machen / sich entscheiden für', hint: 'い-Adjektiv: 〜く + する · な-Adjektiv und Nomen: 〜に + する.', explanation: 'Aus {b} wird {a}: Jemand macht es so oder wählt es.', distractor: 'なりました。' },
    [
      ['Ich habe das Zimmer heller gemacht.', '部屋[へや]を/{明[あか]るくしました}。', '明[あか]るい'],
      ['Ich habe die Küche sauber gemacht.', '台所[だいどころ]を/{きれいにしました}。', 'きれい'],
      ['Ich habe den Text kürzer gemacht.', '文章[ぶんしょう]を/{短[みじか]くしました}。', '短[みじか]い'],
      ['Ich habe die Prüfung einfacher gemacht.', '試験[しけん]を/{簡単[かんたん]にしました}。', '簡単[かんたん]'],
      ['Ich habe mich für das blaue Auto entschieden.', '青[あお]い/{車[くるま]にしました}。', '車[くるま]'],
      ['Ich habe das Badewasser heiß gemacht.', 'お風呂[ふろ]を/{熱[あつ]くしました}。', '熱[あつ]い'],
    ],
  ),
  'n4-naide-nakute': definePoint(
    { cue: 'ohne zu / weil nicht', hint: '〜ないで = ohne es zu tun · 〜なくて = weil nicht (Gefühl, Folge).', explanation: '〜ないで heißt „ohne zu“, 〜なくて nennt den Grund: {s}', distractor: 'ながら、' },
    [
      ['Ich bin ausgegangen, ohne zu frühstücken.', '朝[あさ]ごはんを/{食[た]べないで|食[た]べずに}/出[で]かけました。', '食[た]べる (ohne zu)'],
      ['Ich habe geantwortet, ohne in das Buch zu schauen.', '本[ほん]を/{見[み]ないで|見[み]ずに}/答[こた]えました。', '見[み]る (ohne zu)'],
      ['Weil ich die Kanji nicht verstand, war ich ratlos.', '漢字[かんじ]が/{分[わ]からなくて}/困[こま]りました。', '分[わ]かる (weil nicht)'],
      ['Ich bin zu Fuß gegangen, ohne den Bus zu nehmen.', 'バスに/{乗[の]らないで|乗[の]らずに}/歩[ある]きました。', '乗[の]る (ohne zu)'],
      ['Weil der Bus nicht kam, war ich ratlos.', 'バスが/{来[こ]なくて}/困[こま]りました。', '来[く]る (weil nicht)'],
      ['Ich habe gelernt, ohne zu schlafen.', '昨日[きのう]は/{寝[ね]ないで|寝[ね]ずに}/勉強[べんきょう]しました。', '寝[ね]る (ohne zu)'],
    ],
  ),
  'n4-made-ni': definePoint(
    { cue: 'bis spätestens', hint: 'Zeitpunkt oder Grundform + までに.', explanation: 'Eine Frist steht mit までに: {s}', distractor: 'から' },
    [
      ['Ich gebe das Buch bis Freitag zurück.', '金曜日[きんようび]/{までに}/本[ほん]を/返[かえ]します。'],
      ['Bitte komm bis neun Uhr.', '九時[くじ]/{までに}/来[き]てください。'],
      ['Ich möchte bis nächstes Jahr ein Auto kaufen.', '来年[らいねん]/{までに}/車[くるま]を/買[か]いたいです。'],
      ['Ich räume auf, bevor meine Mutter zurückkommt.', '母[はは]が/帰[かえ]る/{までに}/片付[かたづ]けます。'],
      ['Ich muss den Bericht bis morgen schreiben.', '明日[あした]/{までに}/レポートを/書[か]かなければなりません。'],
      ['Bis zur Prüfung lerne ich die Kanji auswendig.', '試験[しけん]/{までに}/漢字[かんじ]を/覚[おぼ]えます。'],
    ],
  ),
  'n4-aida': definePoint(
    { use: '間[あいだ]', cue: 'während', hint: '間[あいだ] = die ganze Zeit · 間[あいだ]に = irgendwann in dieser Zeit.', explanation: 'Die ganze Zeit über steht 間[あいだ], für ein einmaliges Ereignis 間[あいだ]に: {s}', distractor: 'ながら、' },
    [
      ['Während ich schlief, hat es geregnet (angefangen).', '寝[ね]ている/{間[あいだ]に}、/雨[あめ]が/降[ふ]り始[はじ]めました。', 'irgendwann während'],
      ['Während meine Mutter einkaufte, habe ich geputzt (und wurde fertig).', '母[はは]が/買[か]い物[もの]をしている/{間[あいだ]に}、/掃除[そうじ]を/しました。', 'irgendwann während'],
      ['Die ganzen Ferien über war ich zu Hause.', '休[やす]みの/{間[あいだ]}、/ずっと/家[いえ]に/いました。', 'die ganze Zeit'],
      ['Während ich nicht da war, kam ein Brief.', '私[わたし]が/いない/{間[あいだ]に}、/手紙[てがみ]が/来[き]ました。', 'irgendwann während'],
      ['Während ich auf den Zug wartete, las ich die ganze Zeit ein Buch.', '電車[でんしゃ]を/待[ま]っている/{間[あいだ]}、/ずっと/本[ほん]を/読[よ]んでいました。', 'die ganze Zeit'],
      ['Während ich in Japan bin, möchte ich den Fuji besteigen.', '日本[にほん]に/いる/{間[あいだ]に}、/富士山[ふじさん]に/登[のぼ]りたいです。', 'irgendwann während'],
    ],
  ),
  'n4-mama': definePoint(
    { use: 'まま', cue: 'unverändert lassen', hint: 'た-Form + まま · Nomen + の + まま.', explanation: '{a} beschreibt einen Zustand, der bestehen bleibt: {s}', distractor: 'ながら' },
    [
      ['Ich bin eingeschlafen und habe das Licht angelassen.', '電気[でんき]を/{つけたまま}/寝[ね]ました。', 'つける'],
      ['Ich habe das Fenster offen gelassen und bin ausgegangen.', '窓[まど]を/{開[あ]けたまま}/出[で]かけました。', '開[あ]ける'],
      ['Er ist mit Schuhen ins Zimmer gegangen.', '彼[かれ]は/靴[くつ]を/{はいたまま}/部屋[へや]に/入[はい]りました。', 'はく'],
      ['Ich habe mit aufgesetztem Hut gegessen.', '帽子[ぼうし]を/{かぶったまま}/ごはんを/食[た]べました。', 'かぶる'],
      ['Ich bin mit Brille eingeschlafen.', '眼鏡[めがね]を/{かけたまま}/寝[ね]てしまいました。', 'かける'],
      ['Ich habe ein Buch geliehen und nicht zurückgegeben.', '本[ほん]を/{借[か]りたまま}/返[かえ]していません。', '借[か]りる'],
    ],
  ),
  'n4-baai': definePoint(
    { use: '場合[ばあい]は', cue: 'im Fall, dass', hint: 'Einfache Form + 場合[ばあい]は · Nomen + の場合[ばあい]は.', explanation: '〜場合[ばあい]は nennt einen Fall und was dann gilt: {s}', distractor: 'までに' },
    [
      ['Falls du dich verspätest, ruf bitte an.', '遅[おく]れる/{場合[ばあい]は}、/電話[でんわ]してください。'],
      ['Falls du krank bist, komm bitte nicht.', '病気[びょうき]の/{場合[ばあい]は}、/来[こ]ないでください。'],
      ['Falls du es nicht verstehst, frag bitte den Lehrer.', '分[わ]からない/{場合[ばあい]は}、/先生[せんせい]に/聞[き]いてください。'],
      ['Bei Regen fahre ich mit dem Bus.', '雨[あめ]の/{場合[ばあい]は}、/バスで/行[い]きます。'],
      ['Falls du die Fahrkarte verloren hast, sag bitte dem Bahnhofspersonal Bescheid.', '切符[きっぷ]を/なくした/{場合[ばあい]は}、/駅員[えきいん]に/言[い]ってください。'],
      ['Falls du keine Zeit hast, geht es auch morgen.', '時間[じかん]が/ない/{場合[ばあい]は}、/明日[あした]でも/いいです。'],
    ],
  ),
  'n4-te-iku-kuru': definePoint(
    { cue: 'her / bis jetzt oder weg / von jetzt an', hint: '〜てくる = her, zurück, bis jetzt · 〜ていく = weg, von jetzt an.', explanation: 'Richtung und Entwicklung vom Sprecher aus gesehen: {s}', distractor: 'あります。' },
    [
      ['Ich gehe Milch kaufen und komme wieder.', '牛乳[ぎゅうにゅう]を/{買[か]ってきます}。', '買[か]う (und wiederkommen)'],
      ['Es ist kalt geworden (bis jetzt).', '寒[さむ]く/{なってきました}。', 'なる (Entwicklung bis jetzt)'],
      ['Ich nehme den Regenschirm mit (dorthin).', '傘[かさ]を/{持[も]っていきます|持[も]って行[い]きます}。', '持[も]つ (weg vom Sprecher)'],
      ['Mein Freund hat Kuchen mitgebracht (hierher).', '友達[ともだち]が/ケーキを/{持[も]ってきました|持[も]って来[き]ました}。', '持[も]つ (zum Sprecher her)'],
      ['Ich verstehe Japanisch inzwischen ein wenig (bis jetzt).', '日本語[にほんご]が/少[すこ]し/{分[わ]かってきました}。', '分[わ]かる (Entwicklung bis jetzt)'],
      ['Von jetzt an wird es immer wärmer werden.', 'これから/暖[あたた]かく/{なっていきます}。', 'なる (von jetzt an)'],
      ['Ich nehme mein Kind mit in den Park (dorthin).', '子[こ]どもを/公園[こうえん]へ/{連[つ]れていきます|連[つ]れて行[い]きます}。', '連[つ]れる (weg vom Sprecher)'],
    ],
  ),
  'n4-hajimeru-owaru': definePoint(
    { cue: 'anfangen, weitermachen, fertig werden', hint: 'ます-Stamm + 始[はじ]める / 続[つづ]ける / 終[お]わる.', explanation: 'Am ます-Stamm von {b} hängt das zweite Verb: {a}.', distractor: 'ありました。' },
    [
      ['Ich habe angefangen, Japanisch zu lernen.', '日本語[にほんご]を/{習[なら]い始[はじ]めました}。', '習[なら]う (anfangen)'],
      ['Ich habe den Brief fertig geschrieben.', '手紙[てがみ]を/{書[か]き終[お]わりました|書[か]き終[お]えました}。', '書[か]く (fertig)'],
      ['Ich bin drei Stunden lang immer weiter gelaufen.', '三時間[さんじかん]/{歩[ある]き続[つづ]けました}。', '歩[ある]く (weitermachen)'],
      ['Alle haben angefangen zu essen.', 'みんな/ごはんを/{食[た]べ始[はじ]めました}。', '食[た]べる (anfangen)'],
      ['Ich habe das Buch zu Ende gelesen.', '本[ほん]を/{読[よ]み終[お]わりました|読[よ]み終[お]えました}。', '読[よ]む (fertig)'],
      ['Er hat zwei Stunden lang immer weiter geredet.', '彼[かれ]は/二時間[にじかん]/{話[はな]し続[つづ]けました}。', '話[はな]す (weitermachen)'],
    ],
  ),
  'n4-kata': definePoint(
    { cue: 'die Art, wie man …', hint: 'ます-Stamm + 方[かた], davor の statt を.', explanation: 'Aus {b} wird {a}, die Art und Weise: {s}', distractor: 'を' },
    [
      ['Bitte sag mir, wie man dieses Kanji liest.', 'この漢字[かんじ]/の/{読[よ]み方[かた]}/を教[おし]えてください。', '読[よ]む'],
      ['Ich weiß nicht, wie man den Computer benutzt.', 'パソコン/の/{使[つか]い方[かた]}/が分[わ]かりません。', '使[つか]う'],
      ['Ich habe von meiner Mutter gelernt, wie man Curry kocht.', '母[はは]に/カレー/の/{作[つく]り方[かた]}/を習[なら]いました。', '作[つく]る'],
      ['Ich habe mir gemerkt, wie man das Zeichen schreibt.', '字[じ]/の/{書[か]き方[かた]}/を覚[おぼ]えました。', '書[か]く'],
      ['Wie man zum Bahnhof kommt, ist einfach.', '駅[えき]/への/{行[い]き方[かた]}/は簡単[かんたん]です。', '行[い]く'],
      ['Die Art, wie der Lehrer spricht, ist höflich.', '先生[せんせい]/の/{話[はな]し方[かた]}/は丁寧[ていねい]です。', '話[はな]す'],
    ],
  ),
  'n4-toka-sa': definePoint(
    { cue: 'さ, とか oder てよかった', hint: 'い-Adjektiv ohne い + さ = Nomen · て-Form + よかったです = zum Glück · A とか B とか = zum Beispiel.', explanation: 'So passt das Muster in den Satz: {s}', distractor: 'のに' },
    [
      ['Wie lang ist dieser Fluss? (die Länge)', 'この川[かわ]の/{長[なが]さ}/は/どのくらいですか。', '長[なが]い (als Nomen)'],
      ['Das Gewicht des Gepäcks ist zehn Kilo.', '荷物[にもつ]の/{重[おも]さ}/は/十[じゅっ]キロです。', '重[おも]い (als Nomen)'],
      ['Ich bin froh, dass ich früh gekommen bin.', '早[はや]く/{来[き]てよかった|来[き]て良[よ]かった}/です。', '来[く]る (zum Glück)'],
      ['Ich bin froh, dass ich den Regenschirm mitgenommen habe.', '傘[かさ]を/{持[も]ってきてよかった|持[も]ってきて良[よ]かった}/です。', '持[も]ってくる (zum Glück)'],
      ['Ich mag zum Beispiel Hunde oder Katzen.', '犬[いぬ]/とか/猫[ねこ]/{とか}/が好[す]きです。', 'zum Beispiel'],
      ['Ich trinke zum Beispiel Tee oder Kaffee.', 'お茶[ちゃ]/とか/コーヒー/{とか}/を飲[の]みます。', 'zum Beispiel'],
    ],
  ),
  'n4-ga-suru': definePoint(
    { use: 'がする', cue: 'wahrnehmen', hint: '音[おと] / 声[こえ] / 匂[にお]い / 味[あじ] + がする.', explanation: 'Was man hört, riecht oder schmeckt, steht mit がする: {s}', distractor: 'を' },
    [
      ['Es riecht gut.', 'いい/匂[にお]い/{がします}。'],
      ['Es riecht nach Kaffee.', 'コーヒーの/匂[にお]い/{がします}。'],
      ['Man hört Musik (ein Musikgeräusch).', '音楽[おんがく]の/音[おと]/{がします}。'],
      ['Diese Suppe schmeckt süß.', 'このスープは/甘[あま]い/味[あじ]/{がします}。'],
      ['Nebenan ist die Stimme einer Frau zu hören.', '隣[となり]の部屋[へや]で/女[おんな]の人[ひと]の/声[こえ]/{がします}。'],
      ['Aus der Küche ist ein seltsames Geräusch zu hören.', '台所[だいどころ]で/変[へん]な/音[おと]/{がします}。'],
    ],
  ),
  'n4-ni-tsuite': definePoint(
    { use: 'について', cue: 'über (Thema)', hint: 'Nomen + について.', explanation: 'について nennt das Thema: {s}', distractor: 'まで' },
    [
      ['Wir haben über die Reise gesprochen.', '旅行[りょこう]/{について}/話[はな]しました。'],
      ['Ich lerne etwas über Japan.', '日本[にほん]/{について}/勉強[べんきょう]しています。'],
      ['Bitte schreib über deine Familie.', '家族[かぞく]/{について}/書[か]いてください。'],
      ['Ich denke über die Arbeit nach.', '仕事[しごと]/{について}/考[かんが]えています。'],
      ['Der Lehrer hat über die Prüfung gesprochen.', '先生[せんせい]は/試験[しけん]/{について}/話[はな]しました。'],
      ['Ich habe im Internet etwas über Kyoto nachgeschlagen.', 'インターネットで/京都[きょうと]/{について}/調[しら]べました。'],
    ],
  ),
  'n4-you-ni-mitai-ni': definePoint(
    { cue: 'so wie (Vergleich)', hint: 'Nomen + のように oder Nomen + みたいに. Vor einem Nomen ような / みたいな.', explanation: 'So vergleicht man mit etwas Ähnlichem: {s}', distractor: 'ために' },
    [
      ['Sie singt wie ein Vogel.', '彼女[かのじょ]は/{鳥[とり]のように|鳥[とり]みたいに}/歌[うた]います。', '鳥[とり]'],
      ['Er spricht wie ein Japaner Japanisch.', '彼[かれ]は/{日本人[にほんじん]のように|日本人[にほんじん]みたいに}/日本語[にほんご]を/話[はな]します。', '日本人[にほんじん]'],
      ['Heute ist es kalt wie im Winter.', '今日[きょう]は/{冬[ふゆ]のように|冬[ふゆ]みたいに}/寒[さむ]いです。', '冬[ふゆ]'],
      ['Das Kind schläft wie eine Katze.', '子[こ]どもは/{猫[ねこ]のように|猫[ねこ]みたいに}/寝[ね]ています。', '猫[ねこ]'],
      ['Die Lehrerin ist nett wie eine Mutter.', '先生[せんせい]は/{母[はは]のように|母[はは]みたいに}/優[やさ]しいです。', '母[はは]'],
      ['Dieses Zimmer ist ruhig wie eine Bibliothek.', 'この部屋[へや]は/{図書館[としょかん]のように|図書館[としょかん]みたいに}/静[しず]かです。', '図書館[としょかん]'],
    ],
  ),
  'n4-ru-koto-ga-aru': definePoint(
    { use: 'ことがある', cue: 'es kommt vor', hint: 'Grundform oder ない-Form + ことがあります.', explanation: 'Mit der Grundform oder ない-Form heißt ことがある „manchmal“: {s}', distractor: 'つもりです。' },
    [
      ['Es kommt vor, dass ich spät schlafe.', '遅[おそ]く/{寝[ね]ることがあります}。', '寝[ね]る'],
      ['Es kommt vor, dass ich nicht frühstücke.', '朝[あさ]ごはんを/{食[た]べないことがあります}。', '食[た]べる (nicht)'],
      ['Es kommt vor, dass der Bus nicht kommt.', 'バスが/{来[こ]ないことがあります}。', '来[く]る (nicht)'],
      ['Es kommt vor, dass ich in der Firma Mittagessen koche.', '会社[かいしゃ]で/昼[ひる]ごはんを/{作[つく]ることがあります}。', '作[つく]る'],
      ['Es kommt vor, dass ich sonntags arbeite.', '日曜日[にちようび]に/{働[はたら]くことがあります}。', '働[はたら]く'],
      ['Es kommt vor, dass ich allein reise.', '一人[ひとり]で/{旅行[りょこう]することがあります}。', '旅行[りょこう]する'],
    ],
  ),
  'n4-hazu-ga-nai': definePoint(
    { use: 'はずがない', cue: 'kann nicht sein', hint: 'Einfache Form + はずがありません. な-Adjektiv + な.', explanation: '〜はずがない: Aus gutem Grund hältst du es für unmöglich: {s}', distractor: 'つもりです。' },
    [
      ['Es kann nicht sein, dass er heute kommt.', '彼[かれ]が/今日[きょう]/来[く]る/{はずがありません|はずがないです|はずはありません}。'],
      ['Diese Tasche kann nicht billig sein.', 'このかばんが/安[やす]い/{はずがありません|はずがないです|はずはありません}。'],
      ['So viel kann ein Kind unmöglich essen.', '子[こ]どもが/そんなに/食[た]べられる/{はずがありません|はずがないです|はずはありません}。'],
      ['Der Lehrer kann sich unmöglich irren.', '先生[せんせい]が/間違[まちが]える/{はずがありません|はずがないです|はずはありません}。'],
      ['Diese Prüfung kann nicht einfach sein.', 'この試験[しけん]が/簡単[かんたん]な/{はずがありません|はずがないです|はずはありません}。'],
      ['Mein Freund kann das Versprechen unmöglich vergessen.', '友達[ともだち]が/約束[やくそく]を/忘[わす]れる/{はずがありません|はずがないです|はずはありません}。'],
    ],
  ),
  'n4-te-hoshii': definePoint(
    { use: 'てほしい', cue: 'wollen, dass jemand …', hint: 'Person + に + て-Form + ほしいです · verneint 〜ないでほしい.', explanation: 'Der Wunsch richtet sich an jemand anderen: {s}', distractor: 'たいです。' },
    [
      ['Ich möchte, dass mein Freund kommt.', '友達[ともだち]に/{来[き]てほしいです}。', '来[く]る'],
      ['Ich möchte, dass mein Bruder das Zimmer aufräumt.', '弟[おとうと]に/部屋[へや]を/{片付[かたづ]けてほしいです}。', '片付[かたづ]ける'],
      ['Ich möchte, dass der Lehrer es noch einmal erklärt.', '先生[せんせい]に/もう一度[いちど]/{説明[せつめい]してほしいです}。', '説明[せつめい]する'],
      ['Ich möchte, dass du hier nicht rauchst.', 'ここで/たばこを/{吸[す]わないでほしいです}。', '吸[す]う (nicht)'],
      ['Ich möchte, dass mein Vater gesund wird.', '父[ちち]に/元気[げんき]に/{なってほしいです}。', 'なる'],
      ['Ich möchte, dass meine ältere Schwester diesen Brief liest.', '姉[あね]に/この手紙[てがみ]を/{読[よ]んでほしいです}。', '読[よ]む'],
    ],
  ),
  'n4-tara-dou': definePoint(
    { cue: 'Vorschlag oder Rat', hint: 'た-Form + らどうですか = Vorschlag · Fragewort … た-Form + らいいですか = um Rat fragen.', explanation: '〜たらどうですか schlägt vor, 〜たらいいですか fragt um Rat: {s}', distractor: 'つもり' },
    [
      ['Wie wäre es, wenn du Medizin nimmst?', '薬[くすり]を/{飲[の]んだら}/どうですか。', '飲[の]む'],
      ['Wie wäre es, wenn du den Lehrer fragst?', '先生[せんせい]に/{聞[き]いたら}/どうですか。', '聞[き]く'],
      ['Wie wäre es, wenn du heute früh schläfst?', '今日[きょう]は/早[はや]く/{寝[ね]たら}/どうですか。', '寝[ね]る'],
      ['Wo soll ich die Fahrkarte kaufen?', 'どこで/切符[きっぷ]を/{買[か]ったら}/いいですか。', '買[か]う'],
      ['Um wie viel Uhr soll ich kommen?', '何時[なんじ]に/{来[き]たら}/いいですか。', '来[く]る'],
      ['Wie soll ich diesen Brief schreiben?', 'この手紙[てがみ]は/どう/{書[か]いたら}/いいですか。', '書[か]く'],
    ],
  ),
  'n4-yotei-hitsuyou': definePoint(
    { cue: 'geplant oder nötig', hint: 'Grundform + 予定[よてい]です = geplant · Grundform + 必要[ひつよう]があります = nötig.', explanation: '予定[よてい] ist ein Plan, 必要[ひつよう] eine Notwendigkeit: {s}', distractor: 'はず' },
    [
      ['Nächste Woche ist geplant, nach Osaka zu fahren.', '来週[らいしゅう]/大阪[おおさか]へ/行[い]く/{予定[よてい]です}。', 'geplant'],
      ['Es ist geplant, dass der Lehrer um drei Uhr kommt.', '先生[せんせい]は/三時[さんじ]に/来[く]る/{予定[よてい]です}。', 'geplant'],
      ['Man muss vorher reservieren (es ist nötig).', '先[さき]に/予約[よやく]する/{必要[ひつよう]があります}。', 'nötig'],
      ['Für das Auslandsstudium ist es nötig, Englisch zu lernen.', '留学[りゅうがく]の前[まえ]に/英語[えいご]を/勉強[べんきょう]する/{必要[ひつよう]があります}。', 'nötig'],
      ['Es ist geplant, nächstes Jahr zu heiraten.', '来年[らいねん]/結婚[けっこん]する/{予定[よてい]です}。', 'geplant'],
      ['Es ist nötig, zum Krankenhaus zu gehen.', '病院[びょういん]へ/行[い]く/{必要[ひつよう]があります}。', 'nötig'],
    ],
  ),
  'n4-nasai': definePoint(
    { cue: 'Befehl oder Verbot', hint: 'ます-Stamm + なさい · Grundform + な = Verbot · Befehlsform: 止[と]まれ, 食[た]べろ, しろ.', explanation: 'Aus {b} wird hier {a}.', distractor: 'ください。' },
    [
      ['Iss dein Gemüse! (Mutter zum Kind)', '野菜[やさい]を/{食[た]べなさい}。', '食[た]べる (なさい)'],
      ['Lern Kanji! (Lehrer zum Schüler)', '漢字[かんじ]を/{勉強[べんきょう]しなさい}。', '勉強[べんきょう]する (なさい)'],
      ['Wasch dir die Hände! (Mutter zum Kind)', '手[て]を/{洗[あら]いなさい}。', '洗[あら]う (なさい)'],
      ['Hier nicht betreten! (Schild)', 'ここに/{入[はい]るな}。', '入[はい]る (Verbot)'],
      ['Rauch hier nicht! (grob)', 'ここで/たばこを/{吸[す]うな}。', '吸[す]う (Verbot)'],
      ['Lauf schneller! (Befehlsform)', 'もっと/早[はや]く/{走[はし]れ}。', '走[はし]る (Befehlsform)'],
      ['Steh früh auf! (Befehlsform)', '朝[あさ]/早[はや]く/{起[お]きろ}。', '起[お]きる (Befehlsform)'],
    ],
  ),
  'n4-o-kudasai': definePoint(
    { use: 'お〜ください', cue: 'höfliche Aufforderung', hint: 'お + ます-Stamm + ください · ご + Nomen + ください.', explanation: 'Zu Kunden und Gästen sagt man {a}ください: {s}', distractor: 'たい' },
    [
      ['Bitte warten Sie hier. (sehr höflich)', 'こちらで/{お待[ま]ち}/ください。', '待[ま]つ'],
      ['Bitte setzen Sie sich auf diesen Stuhl. (sehr höflich)', 'この/椅子[いす]に/{お座[すわ]り}/ください。', '座[すわ]る'],
      ['Bitte schreiben Sie Ihren Namen. (sehr höflich)', 'お名前[なまえ]を/{お書[か]き}/ください。', '書[か]く'],
      ['Bitte benutzen Sie den Aufzug. (sehr höflich)', 'エレベーターを/{お使[つか]い|ご利用[りよう]}/ください。', '使[つか]う'],
      ['Bitte kommen Sie herein ins Zimmer. (sehr höflich)', '部屋[へや]に/{お入[はい]り}/ください。', '入[はい]る'],
      ['Bitte nehmen Sie eine Broschüre. (sehr höflich)', 'パンフレットを/{お取[と]り}/ください。', '取[と]る'],
    ],
  ),
  'n4-kudasaru-itadaku': definePoint(
    { cue: 'geben und bekommen, höflich', hint: 'Lehrer が + くださる · Lehrer に + いただく (ich bekomme) · Lehrer に + 差[さ]し上[あ]げる (ich gebe).', explanation: 'Statt {b} steht bei Höhergestellten die höfliche Form: {s}', distractor: 'ありました。' },
    [
      ['Der Lehrer hat mir ein Buch geschenkt.', '先生[せんせい]が/本[ほん]を/{くださいました}。', 'くれる'],
      ['Ich habe vom Lehrer ein Wörterbuch bekommen.', '先生[せんせい]に/辞書[じしょ]を/{いただきました}。', 'もらう'],
      ['Ich habe der Firmenchefin Blumen überreicht.', '社長[しゃちょう]に/花[はな]を/{差[さ]し上[あ]げました}。', 'あげる'],
      ['Der Firmenchef hat mich mit dem Auto gebracht.', '社長[しゃちょう]が/車[くるま]で/{送[おく]ってくださいました}。', '送[おく]ってくれる'],
      ['Ich habe mir vom Lehrer den Aufsatz korrigieren lassen.', '先生[せんせい]に/作文[さくぶん]を/{直[なお]していただきました}。', '直[なお]してもらう'],
      ['Der Lehrer hat mir Kanji beigebracht.', '先生[せんせい]が/漢字[かんじ]を/{教[おし]えてくださいました}。', '教[おし]えてくれる'],
    ],
  ),
};
