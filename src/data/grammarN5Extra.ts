import { Exercise, GrammarPoint } from '../types/grammar';

export const N5_GRAMMAR_EXTRA: GrammarPoint[] = [
  {
    id: 'n5-desu-janai',
    level: 'N5',
    category: 'nuance',
    pattern: '〜です / 〜じゃないです',
    reading: 'です / じゃないです',
    titleDe: 'Höfliche Kopula (sein / nicht sein)',
    summaryDe: 'Verbindet Nomen und な-Adjektive höflich mit dem Subjekt und verneint sie im Alltag. Das Thema wird mit は (gelesen „wa“) markiert.',
    formation: 'Nomen A + は + Nomen B / な-Adj + です · Verneinung: + じゃないです (formeller: ではありません)',
    tipDe: 'Im gesprochenen Alltag ist じゃないです deutlich häufiger als ではありません.',
    examples: [
      { jp: '私[わたし]は学生[がくせい]です。', de: 'Ich bin Student.' },
      { jp: '田中[たなか]さんは先生[せんせい]じゃないです。', de: 'Herr Tanaka ist kein Lehrer.' },
    ],
  },
  {
    id: 'n5-deshita',
    level: 'N5',
    category: 'verbs',
    pattern: '〜でした / 〜じゃなかったです',
    reading: 'でした / じゃなかったです',
    titleDe: 'Vergangenheit von Nomen & な-Adjektiven',
    summaryDe: 'Setzt Nomen und な-Adjektive höflich in die Vergangenheit (positiv und negativ).',
    formation: 'Nomen / な-Adj + でした · Verneinung: + じゃなかったです',
    tipDe: 'Achte darauf, dass い-Adjektive nicht でした verwenden, sondern 〜かったです.',
    examples: [
      { jp: '昨日[きのう]は雨[あめ]でした。', de: 'Gestern war es regnerisch.' },
      { jp: 'テストは簡単[かんたん]じゃなかったです。', de: 'Der Test war nicht einfach.' },
    ],
  },
  {
    id: 'n5-ka-question',
    level: 'N5',
    category: 'particles',
    pattern: '〜か',
    reading: 'か',
    titleDe: 'Fragesätze & W-Fragen',
    summaryDe: 'Macht aus jeder höflichen Aussage eine Frage — ohne die Wortstellung zu ändern.',
    formation: 'Höflicher Satz + か',
    tipDe: 'Im Japanischen brauchst du am Ende bei か eigentlich kein Fragezeichen (im Alltag nutzt man es manchmal locker).',
    examples: [
      { jp: '学生[がくせい]ですか。', de: 'Sind Sie Student?' },
      { jp: '田中[たなか]さんは日本人[にほんじん]ですか。', de: 'Ist Herr Tanaka Japaner?' },
    ],
  },
  {
    id: 'n5-no-possession',
    level: 'N5',
    category: 'particles',
    pattern: '〜の',
    reading: 'の',
    titleDe: 'Besitz & Nomen-Verbindung',
    summaryDe: 'Verknüpft zwei Nomen: Besitzer, Herkunft, Thema oder Zugehörigkeit.',
    formation: 'Nomen A + の + Nomen B',
    tipDe: 'Der Hauptbegriff steht im Japanischen immer hinten: 日本[にほん]の本[ほん] = Buch aus Japan.',
    examples: [
      { jp: '私[わたし]の本[ほん]です。', de: 'Das ist mein Buch.' },
      { jp: '田中[たなか]さんの車[くるま]です。', de: 'Das ist Herr Tanakas Auto.' },
    ],
  },
  {
    id: 'n5-mo',
    level: 'N5',
    category: 'particles',
    pattern: '〜も',
    reading: 'も',
    titleDe: 'Auch / Ebenfalls',
    summaryDe: 'Ersetzt は, が oder を, um auszudrücken, dass etwas ebenfalls zutrifft.',
    formation: 'Nomen + も',
    tipDe: 'Sag niemals はも oder がも — も ersetzt diese Partikeln direkt.',
    examples: [
      { jp: '私[わたし]も学生[がくせい]です。', de: 'Ich bin auch Student.' },
      { jp: 'コーヒーも飲[の]みます。', de: 'Ich trinke auch Kaffee.' },
    ],
  },
  {
    id: 'n5-to-ya',
    level: 'N5',
    category: 'particles',
    pattern: '〜と / 〜や',
    reading: 'と / や',
    titleDe: 'Vollständige vs. offene Aufzählung',
    summaryDe: 'と listet alle Nomen vollständig auf, や nennt nur Beispiele („und so weiter“).',
    formation: 'Nomen A + と/や + Nomen B (bei や oft + など)',
    tipDe: 'Nutze と für „genau A und B“, や für „zum Beispiel A, B und anderes“.',
    examples: [
      { jp: 'パンと牛乳[ぎゅうにゅう]を買[か]いました。', de: 'Ich habe Brot und Milch gekauft.' },
      { jp: '机[つくえ]の上[うえ]に本[ほん]やペンなどがあります。', de: 'Auf dem Tisch liegen u. a. Bücher und Stifte.' },
    ],
  },
  {
    id: 'n5-kara-made',
    level: 'N5',
    category: 'particles',
    pattern: '〜から〜まで',
    reading: 'から〜まで',
    titleDe: 'Von … bis … (Zeit & Ort)',
    summaryDe: 'Gibt den Startpunkt (から) und Endpunkt (まで) einer Zeitspanne oder Strecke an.',
    formation: 'Start + から + Ende + まで',
    tipDe: 'Beide Partikeln funktionieren auch einzeln: 9時[じ]から (ab 9 Uhr), 駅[えき]まで (bis zum Bahnhof).',
    examples: [
      { jp: '九時[くじ]から五時[ごじ]まで働[はたら]きます。', de: 'Ich arbeite von 9 bis 17 Uhr.' },
      { jp: '家[いえ]から駅[えき]まで歩[ある]きます。', de: 'Ich gehe von zu Hause bis zum Bahnhof zu Fuß.' },
    ],
  },
  {
    id: 'n5-ko-so-a-do',
    level: 'N5',
    category: 'nuance',
    pattern: 'これ・それ・あれ / この・その・あの',
    reading: 'これ・それ・あれ / この・その・あの',
    titleDe: 'Demonstrativpronomen (hier / dort / drüben)',
    summaryDe: 'これ/それ/あれ stehen allein, この/その/あの stehen immer direkt vor einem Nomen.',
    formation: 'これ/それ/あれ + は · この/その/あの + Nomen',
    tipDe: 'こ = nah bei mir, そ = nah beim Zuhörer, あ = weit weg von beiden, ど = Fragewort.',
    examples: [
      { jp: 'これは私[わたし]の辞書[じしょ]です。', de: 'Das hier ist mein Wörterbuch.' },
      { jp: 'あの店[みせ]は安[やす]いです。', de: 'Der Laden dort drüben ist günstig.' },
    ],
  },
  {
    id: 'n5-arimasu-imasu',
    level: 'N5',
    category: 'verbs',
    pattern: '〜があります / 〜がいます',
    reading: 'があります / がいます',
    titleDe: 'Es gibt / sich befinden (unbelebt vs. belebt)',
    summaryDe: 'あります nutzt man für Dinge, Orte und Pflanzen; います für Menschen und Tiere.',
    formation: 'Ort + に + Subjekt + が + あります / います',
    tipDe: 'Bei Lebewesen (Hund, Katze, Freund, Lehrer) immer います wählen!',
    examples: [
      { jp: '部屋[へや]に机[つくえ]があります。', de: 'Im Zimmer steht ein Schreibtisch.' },
      { jp: '公園[こうえん]に猫[ねこ]がいます。', de: 'Im Park ist eine Katze.' },
    ],
  },
  {
    id: 'n5-masu-neg',
    level: 'N5',
    category: 'verbs',
    pattern: '〜ません / 〜ませんでした',
    reading: 'ません / ませんでした',
    titleDe: 'Höfliche Verb-Verneinung (Gegenwart & Vergangenheit)',
    summaryDe: 'Verneint Handlungen höflich in der Gegenwart/Zukunft (ません) und Vergangenheit (ませんでした).',
    formation: 'Verb-Stamm + ません / ませんでした',
    tipDe: 'In der Vergangenheit einfach でした direkt an ません anhängen.',
    examples: [
      { jp: 'お酒[さけ]を飲[の]みません。', de: 'Ich trinke keinen Alkohol.' },
      { jp: '昨日[きのう]はテレビを見[み]ませんでした。', de: 'Gestern habe ich kein Fernsehen geschaut.' },
    ],
  },
  {
    id: 'n5-mashou',
    level: 'N5',
    category: 'requests',
    pattern: '〜ましょう / 〜ましょうか',
    reading: 'ましょう / ましょうか',
    titleDe: 'Vorschlag („Lass uns …“) & Hilfe anbieten',
    summaryDe: 'ましょう schlägt eine gemeinsame Handlung vor; ましょうか bietet höflich Hilfe an.',
    formation: 'Verb-Stamm + ましょう / ましょうか',
    tipDe: '手伝[てつだ]いましょうか？ = „Soll ich dir helfen?“ — extrem nützlich im Alltag!',
    examples: [
      { jp: '少[すこ]し休[やす]みましょう。', de: 'Lass uns kurz Pause machen.' },
      { jp: '荷物[にもつ]を持[も]ちましょうか。', de: 'Soll ich dein Gepäck tragen?' },
    ],
  },
  {
    id: 'n5-masen-ka',
    level: 'N5',
    category: 'requests',
    pattern: '〜ませんか',
    reading: 'ませんか',
    titleDe: 'Höfliche Einladung („Möchtest du nicht …?“)',
    summaryDe: 'Lädt jemanden sehr höflich und unverbindlich zu einer gemeinsamen Aktivität ein.',
    formation: 'Verb-Stamm + ませんか',
    tipDe: 'Höflicher als ましょう, weil die andere Person leicht ablehnen kann.',
    examples: [
      { jp: '一緒[いっしょ]に映画[えいが]を見[み]ませんか。', de: 'Möchtest du zusammen einen Film schauen?' },
      { jp: '明日[あした]カフェに行[い]きませんか。', de: 'Wollen wir morgen ins Café gehen?' },
    ],
  },
  {
    id: 'n5-ga-but',
    level: 'N5',
    category: 'reasons',
    pattern: '〜が / 〜けど',
    reading: 'が / けど',
    titleDe: 'Aber / Jedoch (Kontrast verbinden)',
    summaryDe: 'Verbindet zwei Sätze mit leichtem Gegensatz oder dient als weiche Einleitung.',
    formation: 'Satz A + が / けど + Satz B',
    tipDe: 'が klingt höflich/neutral, けど lockerer im gesprochenen Japanisch.',
    examples: [
      { jp: '日本語[にほんご]は難[むずか]しいですが、面白[おもしろ]いです。', de: 'Japanisch ist schwer, aber interessant.' },
      { jp: '高[たか]いけど、買[か]いたいです。', de: 'Es ist teuer, aber ich möchte es kaufen.' },
    ],
  },
  {
    id: 'n5-suki-kirai',
    level: 'N5',
    category: 'nuance',
    pattern: '〜が好[す]きです / 〜が嫌[きら]いです',
    reading: 'がすきです / がきらいです',
    titleDe: 'Mögen & nicht mögen',
    summaryDe: 'Drückt Vorlieben und Abneigungen aus. Das Objekt steht im Japanischen mit が!',
    formation: 'Nomen + が + 好[す]きです / 嫌[きら]いです',
    tipDe: '好[す]き und 嫌[きら]い sind な-Adjektive — Verneinung: 好[す]きじゃないです.',
    examples: [
      { jp: '音楽[おんがく]が好[す]きです。', de: 'Ich mag Musik.' },
      { jp: '納豆[なっとう]が嫌[きら]いです。', de: 'Ich mag Natto nicht.' },
    ],
  },
  {
    id: 'n5-jouzu-heta',
    level: 'N5',
    category: 'nuance',
    pattern: '〜が上手[じょうず]です / 〜が下手[へた]です',
    reading: 'がじょうずです / がへたです',
    titleDe: 'Gut / schlecht in etwas sein',
    summaryDe: 'Beschreibt Fähigkeiten mit な-Adjektiven und der Partikel が.',
    formation: 'Nomen + が + 上手[じょうず]です / 下手[へた]です',
    tipDe: 'Über sich selbst sagt man aus Bescheidenheit selten 上手[じょうず]です — lieber 得意[とくい] (gut) oder 少[すこ]しできます.',
    examples: [
      { jp: '妹[いもうと]は料理[りょうり]が上手[じょうず]です。', de: 'Meine jüngere Schwester kocht gut.' },
      { jp: '私[わたし]は歌[うた]が下手[へた]です。', de: 'Ich singe schlecht.' },
    ],
  },
  {
    id: 'n5-hoshii',
    level: 'N5',
    category: 'nuance',
    pattern: '〜がほしいです',
    reading: 'がほしいです',
    titleDe: 'Etwas haben wollen (Nomen)',
    summaryDe: 'Drückt den eigenen Wunsch nach einem Gegenstand oder einer Sache aus.',
    formation: 'Nomen + が + ほしいです',
    tipDe: 'ほしい verhält sich wie ein い-Adjektiv: ほしくないです, ほしかったです.',
    examples: [
      { jp: '新[あたら]しい靴[くつ]がほしいです。', de: 'Ich möchte neue Schuhe haben.' },
      { jp: '時間[じかん]がほしいです。', de: 'Ich wünsche mir mehr Zeit.' },
    ],
  },
  {
    id: 'n5-yori-no-hou',
    level: 'N5',
    category: 'nuance',
    pattern: 'AよりBのほうが〜',
    reading: 'より / のほうが',
    titleDe: 'Vergleich („B ist … als A“)',
    summaryDe: 'Vergleicht zwei Dinge miteinander. より markiert den Vergleichswert („als“).',
    formation: 'A + より + B + のほうが + Adjektivです',
    tipDe: 'Die Reihenfolge ist flexibel: BのほうがAより〜 bedeutet exakt dasselbe.',
    examples: [
      { jp: '夏[なつ]より冬[ふゆ]のほうが好[す]きです。', de: 'Ich mag den Winter lieber als den Sommer.' },
      { jp: 'バスより電車[でんしゃ]のほうが速[はや]いです。', de: 'Der Zug ist schneller als der Bus.' },
    ],
  },
  {
    id: 'n5-ichiban',
    level: 'N5',
    category: 'nuance',
    pattern: '〜の中[なか]で〜が一番[いちばん]〜',
    reading: 'のなかで / がいちばん',
    titleDe: 'Superlativ („am meisten / am besten“)',
    summaryDe: 'Wählt innerhalb einer Gruppe (の中[なか]で) das Element mit der höchsten Eigenschaft (一番[いちばん]).',
    formation: 'Gruppe + の中[なか]で + Nomen + が + 一番[いちばん] + Adjektivです',
    tipDe: 'In Fragen steht das Fragewort vor が: スポーツの中[なか]で何[なに]が一番[いちばん]好[す]きですか？',
    examples: [
      { jp: '季節[きせつ]の中[なか]で秋[あき]が一番[いちばん]好[す]きです。', de: 'Von den Jahreszeiten mag ich den Herbst am liebsten.' },
      { jp: '日本[にほん]で東京[とうきょう]が一番[いちばん]大[おお]きいです。', de: 'In Japan ist Tokio am größten.' },
    ],
  },
  {
    id: 'n5-ni-iku',
    level: 'N5',
    category: 'verbs',
    pattern: '〜に行[い]く / 〜に来[く]る',
    reading: 'にいく / にくる',
    titleDe: 'Gehen/kommen, um etwas zu tun',
    summaryDe: 'Drückt den Zweck einer Bewegung aus („gehen zum Essen / Einkaufen“).',
    formation: 'Verb-Stamm (oder Nomen) + に + 行[い]く / 来[く]る / 帰[かえ]る',
    tipDe: 'Bei する-Verben wie 買[か]い物[もの]する fällt する einfach weg: 買[か]い物[もの]に行[い]く.',
    examples: [
      { jp: '図書館[としょかん]へ本[ほん]を借[か]りに行[い]きます。', de: 'Ich gehe in die Bibliothek, um ein Buch auszuleihen.' },
      { jp: 'デパートへ買[か]い物[もの]に行[い]きました。', de: 'Ich bin ins Kaufhaus einkaufen gegangen.' },
    ],
  },
  {
    id: 'n5-te-kara',
    level: 'N5',
    category: 'conditions',
    pattern: '〜てから',
    reading: 'てから',
    titleDe: 'Nachdem man etwas getan hat',
    summaryDe: 'Betont eine klare zeitliche Reihenfolge: erst A abschließen, dann B.',
    formation: 'Verb (て-Form) + から + Satz B',
    tipDe: 'Stärker als die einfache て-Form — „erst nachdem“.',
    examples: [
      { jp: '手[て]を洗[あら]ってから、食[た]べます。', de: 'Nachdem ich mir die Hände gewaschen habe, esse ich.' },
      { jp: '仕事[しごと]が終[お]わってから、運動[うんどう]します。', de: 'Nach Feierabend mache ich Sport.' },
    ],
  },
  {
    id: 'n5-tari-tari',
    level: 'N5',
    category: 'verbs',
    pattern: '〜たり〜たりする',
    reading: 'たり〜たりする',
    titleDe: 'Unter anderem A und B tun',
    summaryDe: 'Zählt beispielhaft mehrere Aktivitäten auf, ohne Anspruch auf Vollständigkeit.',
    formation: 'Verb (た-Form) + り + Verb (た-Form) + り + します',
    tipDe: 'Die Zeitform (Gegenwart/Vergangenheit) steht nur am finalen します/しました.',
    examples: [
      { jp: '週末[しゅうまつ]は本[ほん]を読[よ]んだり、映画[えいが]を見[み]たりします。', de: 'Am Wochenende lese ich u. a. Bücher und schaue Filme.' },
      { jp: '昨日[きのう]は掃除[そうじ]したり、洗濯[せんたく]したりしました。', de: 'Gestern habe ich u. a. geputzt und Wäsche gewaschen.' },
    ],
  },
  {
    id: 'n5-no-ga-verb',
    level: 'N5',
    category: 'nuance',
    pattern: '〜のが好[す]き / 〜のが上手[じょうず]',
    reading: 'のがすき / のがじょうず',
    titleDe: 'Nominalisierung mit の',
    summaryDe: 'Verwandelt ein Verb in ein Nomen („das Lesen“, „das Kochen“), um es mit 好[す]き/上手[じょうず]/速[はや]い zu verbinden.',
    formation: 'Verb (Grundform) + の + が + 好[す]き/上手[じょうず]/速[はや]い',
    tipDe: 'So kannst du sagen: „Ich mag es zu kochen“ = 料理[りょうり]を作[つく]るのが好[す]きです.',
    examples: [
      { jp: '写真[しゃしん]を撮[と]るのが好[す]きです。', de: 'Ich mache gerne Fotos.' },
      { jp: '彼[かれ]は走[はし]るのが速[はや]いです。', de: 'Er läuft schnell.' },
    ],
  },
  {
    id: 'n5-plain-to-omou',
    level: 'N5',
    category: 'nuance',
    pattern: '〜と思[おも]います',
    reading: 'とおもいます',
    titleDe: 'Ich denke, dass …',
    summaryDe: 'Gibt die eigene Meinung oder Vermutung wieder — davor steht immer die Grundform.',
    formation: 'Satz (Grundform) + と + 思[おも]います',
    tipDe: 'Bei Nomen und な-Adjektiven im Präsens ein だ vor と setzen: 静[しず]かだと思[おも]います.',
    examples: [
      { jp: '明日[あした]は晴[は]れると思[おも]います。', de: 'Ich denke, morgen wird es sonnig.' },
      { jp: 'この店[みせ]は便利[べんり]だと思[おも]います。', de: 'Ich finde, dieser Laden ist praktisch.' },
    ],
  },
  {
    id: 'n5-toki',
    level: 'N5',
    category: 'conditions',
    pattern: '〜とき',
    reading: 'とき',
    titleDe: 'Wenn / Als (Zeitpunkt)',
    summaryDe: 'Beschreibt den Zeitpunkt einer Handlung: „wenn ich … bin / als ich … war“.',
    formation: 'Verb (Grund-/た-Form) · い-Adj · な-Adjな · Nomenの + とき',
    tipDe: 'Präsens vor とき = vor der Handlung, た-Form vor とき = nach der Handlung.',
    examples: [
      { jp: '暇[ひま]なとき、音楽[おんがく]を聞[き]きます。', de: 'Wenn ich frei habe, höre ich Musik.' },
      { jp: '日本[にほん]へ行[い]ったとき、写真[しゃしん]を撮[と]りました。', de: 'Als ich nach Japan gereist bin, habe ich Fotos gemacht.' },
    ],
  },
  {
    id: 'n5-dake-shika',
    level: 'N5',
    category: 'particles',
    pattern: '〜だけ / 〜しか〜ない',
    reading: 'だけ / しか〜ない',
    titleDe: 'Nur (neutral vs. einschränkend)',
    summaryDe: 'だけ bedeutet neutral „nur“, während しか immer mit einer Verneinung steht und „nicht mehr als / bloß“ betont.',
    formation: 'Nomen + だけ (positiv) · Nomen + しか + Verneinung',
    tipDe: 'Bei しか muss das Verb am Ende zwingend negativ sein!',
    examples: [
      { jp: '五分[ごふん]だけ待[ま]ってください。', de: 'Bitte warte nur 5 Minuten.' },
      { jp: '時間[じかん]が十分[じゅっぷん]しかありません。', de: 'Wir haben leider nur 10 Minuten Zeit.' },
    ],
  },
];

export const N5_EXERCISES_EXTRA: Exercise[] = [
  // n5-desu-janai
  {
    id: 'ex-n5-desu-1', grammarId: 'n5-desu-janai', type: 'cloze',
    promptDe: '„Ich bin kein Student.“', sentenceBefore: '私[わたし]は学生[がくせい]', sentenceAfter: '。',
    cue: 'nicht sein (Alltag, höflich)', acceptedAnswers: ['じゃないです', 'ではありません'], acceptedKana: ['じゃないです', 'ではありません'],
    displayAnswer: 'じゃないです', hint: 'Nomen + じゃないです.', explanationDe: 'Im Alltag verneint man です meistens mit じゃないです.',
  },
  {
    id: 'ex-n5-desu-2', grammarId: 'n5-desu-janai', type: 'translate',
    promptDe: 'Schreibe: „Ich bin Lehrer.“', vocabHints: [{ jp: '先生 (せんせい)', de: 'Lehrer' }],
    acceptedAnswers: ['私は先生です', '先生です'], acceptedKana: ['わたしはせんせいです', 'せんせいです'],
    displayAnswer: '私[わたし]は先生[せんせい]です。', hint: 'Nomen + です.', explanationDe: 'Mit です beendest du eine höfliche Aussage.',
  },
  {
    id: 'ex-n5-desu-3', grammarId: 'n5-desu-janai', type: 'puzzle',
    promptDe: 'Baue: „Ich bin kein Lehrer.“', tokens: ['私[わたし]は', '先生[せんせい]', 'じゃないです。'], distractor: 'じゃなかった',
    hint: 'Thema + は + Nomen + じゃないです.', explanationDe: '私[わたし]は先生[せんせい]じゃないです bedeutet „Ich bin kein Lehrer.“',
  },
  {
    id: 'ex-n5-desu-4', grammarId: 'n5-desu-janai', type: 'fix',
    promptDe: 'Korrigiere die falsche Verneinung.', segments: ['私[わたし]は', '医者[いしゃ]', 'くないです。'], errorIndex: 2,
    acceptedFixes: ['じゃないです', 'ではありません'], acceptedFixesKana: ['じゃないです', 'ではありません'],
    displayFix: 'じゃないです', correctedFullSentence: '私[わたし]は医者[いしゃ]じゃないです。',
    hint: 'くない ist nur für い-Adjektive.', explanationDe: 'Nomen verneint man mit じゃないです.',
  },

  // n5-deshita
  {
    id: 'ex-n5-deshita-1', grammarId: 'n5-deshita', type: 'cloze',
    promptDe: '„Gestern war es regnerisch.“', sentenceBefore: '昨日[きのう]は雨[あめ]', sentenceAfter: '。',
    cue: 'war (höflich)', acceptedAnswers: ['でした'], acceptedKana: ['でした'],
    displayAnswer: 'でした', hint: 'Vergangenheit von です.', explanationDe: 'Nomen + でした bildet die höfliche Vergangenheit.',
  },
  {
    id: 'ex-n5-deshita-2', grammarId: 'n5-deshita', type: 'translate',
    promptDe: 'Schreibe: „Gestern war es nicht ruhig.“', vocabHints: [{ jp: '昨日 (きのう)', de: 'gestern' }, { jp: '静か (しずか)', de: 'ruhig' }],
    acceptedAnswers: ['昨日は静かじゃなかったです', '昨日は静かではありませんでした'], acceptedKana: ['きのうはしずかじゃなかったです', 'きのうはしずかではありませんでした'],
    displayAnswer: '昨日[きのう]は静[しず]かじゃなかったです。', hint: 'な-Adj + じゃなかったです.', explanationDe: 'Die Vergangenheit der Verneinung von な-Adjektiven ist じゃなかったです.',
  },
  {
    id: 'ex-n5-deshita-3', grammarId: 'n5-deshita', type: 'puzzle',
    promptDe: 'Baue: „Der Test war einfach.“', tokens: ['テストは', '簡単[かんたん]', 'でした。'], distractor: 'かったです',
    hint: '簡単[かんたん] ist ein な-Adjektiv.', explanationDe: 'Bei な-Adjektiven nutzt man でした.',
  },
  {
    id: 'ex-n5-deshita-4', grammarId: 'n5-deshita', type: 'fix',
    promptDe: 'Korrigiere den Fehler.', segments: ['昨日[きのう]は', '休[やす]み', 'でしたない。'], errorIndex: 2,
    acceptedFixes: ['じゃなかったです', 'ではありませんでした'], acceptedFixesKana: ['じゃなかったです', 'ではありませんでした'],
    displayFix: 'じゃなかったです', correctedFullSentence: '昨日[きのう]は休[やす]みじゃなかったです。',
    hint: 'Negative Vergangenheit von です.', explanationDe: 'Die korrekte negative Vergangenheit lautet じゃなかったです.',
  },

  // n5-ka-question
  {
    id: 'ex-n5-ka-1', grammarId: 'n5-ka-question', type: 'cloze',
    promptDe: '„Sind Sie Lehrer?“', sentenceBefore: '先生[せんせい]です', sentenceAfter: '。',
    cue: 'Fragepartikel', acceptedAnswers: ['か'], acceptedKana: ['か'],
    displayAnswer: 'か', hint: 'Am Satzende anhängen.', explanationDe: 'か macht einen höflichen Satz zur Frage.',
  },
  {
    id: 'ex-n5-ka-2', grammarId: 'n5-ka-question', type: 'translate',
    promptDe: 'Schreibe: „Sind Sie Student?“', vocabHints: [{ jp: '学生 (がくせい)', de: 'Student' }],
    acceptedAnswers: ['学生ですか', 'あなたは学生ですか'], acceptedKana: ['がくせいですか', 'あなたはがくせいですか'],
    displayAnswer: '学生[がくせい]ですか。', hint: 'Nomen + ですか.', explanationDe: 'Mit ですか wird eine höfliche Aussage zur Frage.',
  },
  {
    id: 'ex-n5-ka-3', grammarId: 'n5-ka-question', type: 'puzzle',
    promptDe: 'Baue: „Sind Sie Student?“', tokens: ['学生[がくせい]', 'です', 'か。'], distractor: 'が',
    hint: 'Höfliche Frage mit か.', explanationDe: '学生[がくせい]ですか？ bedeutet „Sind Sie Student?“.',
  },
  {
    id: 'ex-n5-ka-4', grammarId: 'n5-ka-question', type: 'dialogue',
    contextDe: 'Du lernst jemanden neu kennen.', speakerA: { name: 'Kenji', jp: 'こんにちは。学生[がくせい]ですか。', de: 'Hallo. Bist du Student?' },
    replyGoalDe: 'Frage zurück: „Sind Sie Japaner?“', vocabHints: [{ jp: '日本人 (にほんじん)', de: 'Japaner' }],
    acceptedAnswers: ['日本人ですか', 'あなたは日本人ですか'], acceptedKana: ['にほんじんですか', 'あなたはにほんじんですか'], displayAnswer: '日本人[にほんじん]ですか。',
    hint: 'Nomen + ですか.', explanationDe: 'Einfache höfliche Frage ohne Wortstellungswechsel.',
  },

  // n5-no-possession
  {
    id: 'ex-n5-no-1', grammarId: 'n5-no-possession', type: 'cloze',
    promptDe: '„Mein Buch“', sentenceBefore: '私[わたし]', sentenceAfter: '本[ほん]です。',
    cue: 'Besitzpartikel', acceptedAnswers: ['の'], acceptedKana: ['の'],
    displayAnswer: 'の', hint: 'Verbindet zwei Nomen.', explanationDe: '私[わたし]の本[ほん] bedeutet „mein Buch“.',
  },
  {
    id: 'ex-n5-no-2', grammarId: 'n5-no-possession', type: 'translate',
    promptDe: 'Schreibe: „Japanisches Buch“', vocabHints: [{ jp: '日本語 (にほんご)', de: 'Japanisch' }, { jp: '本 (ほん)', de: 'Buch' }],
    acceptedAnswers: ['日本語の本', '日本の本'], acceptedKana: ['にほんごのほん', 'にほんのほん'],
    displayAnswer: '日本語[にほんご]の本[ほん]', hint: 'Nomen A + の + Nomen B.', explanationDe: 'Das Hauptnomen steht immer nach の.',
  },
  {
    id: 'ex-n5-no-3', grammarId: 'n5-no-possession', type: 'puzzle',
    promptDe: 'Baue: „Das ist Herr Tanakas Auto.“', tokens: ['田中[たなか]さんの', '車[くるま]', 'です。'], distractor: 'が',
    hint: 'Besitzer zuerst mit の.', explanationDe: '田中[たなか]さんの車[くるま] = Herr Tanakas Auto.',
  },
  {
    id: 'ex-n5-no-4', grammarId: 'n5-no-possession', type: 'fix',
    promptDe: 'Korrigiere die Partikel.', segments: ['私[わたし]', 'に', 'かばんです。'], errorIndex: 1,
    acceptedFixes: ['の'], acceptedFixesKana: ['の'],
    displayFix: 'の', correctedFullSentence: '私[わたし]のかばんです。',
    hint: 'Besitz zwischen zwei Nomen.', explanationDe: 'Für Besitz nutzt man immer の.',
  },

  // n5-mo
  {
    id: 'ex-n5-mo-1', grammarId: 'n5-mo', type: 'cloze',
    promptDe: '„Ich bin auch Student.“', sentenceBefore: '私[わたし]', sentenceAfter: '学生[がくせい]です。',
    cue: 'auch / ebenfalls', acceptedAnswers: ['も'], acceptedKana: ['も'],
    displayAnswer: 'も', hint: 'Ersetzt は.', explanationDe: '私[わたし]も bedeutet „ich auch“.',
  },
  {
    id: 'ex-n5-mo-2', grammarId: 'n5-mo', type: 'translate',
    promptDe: 'Schreibe: „Ich trinke auch Tee.“', vocabHints: [{ jp: 'お茶 (おちゃ)', de: 'Tee' }, { jp: '飲みます (のみます)', de: 'trinke' }],
    acceptedAnswers: ['お茶も飲みます', '私もお茶を飲みます'], acceptedKana: ['おちゃものみます', 'わたしもおちゃをのみます'],
    displayAnswer: 'お茶[ちゃ]も飲[の]みます。', hint: 'も ersetzt を.', explanationDe: 'お茶[ちゃ]も飲[の]みます betont, dass auch Tee getrunken wird.',
  },
  {
    id: 'ex-n5-mo-3', grammarId: 'n5-mo', type: 'puzzle',
    promptDe: 'Baue: „Morgen ist es auch kalt.“', tokens: ['明日[あした]', 'も', '寒[さむ]いです。'], distractor: 'は',
    hint: 'も ersetzt は direkt.', explanationDe: '明日[あした]も寒[さむ]いです = Morgen ist es auch kalt.',
  },
  {
    id: 'ex-n5-mo-4', grammarId: 'n5-mo', type: 'fix',
    promptDe: 'Entferne die doppelte Partikel.', segments: ['私[わたし]', 'はも', '行[い]きます。'], errorIndex: 1,
    acceptedFixes: ['も'], acceptedFixesKana: ['も'],
    displayFix: 'も', correctedFullSentence: '私[わたし]も行[い]きます。',
    hint: 'は und も werden nie kombiniert.', explanationDe: 'も ersetzt は vollständig.',
  },

  // n5-to-ya
  {
    id: 'ex-n5-toya-1', grammarId: 'n5-to-ya', type: 'cloze',
    promptDe: '„Ich habe genau Brot und Milch gekauft.“', sentenceBefore: 'パン', sentenceAfter: '牛乳[ぎゅうにゅう]を買[か]いました。',
    cue: 'vollständiges „und“', acceptedAnswers: ['と'], acceptedKana: ['と'],
    displayAnswer: 'と', hint: 'Vollständige Aufzählung.', explanationDe: 'と verbindet Nomen vollständig.',
  },
  {
    id: 'ex-n5-toya-2', grammarId: 'n5-to-ya', type: 'cloze',
    promptDe: '„Auf dem Tisch liegen u. a. Bücher und Stifte.“', sentenceBefore: '本[ほん]', sentenceAfter: 'ペンなどがあります。',
    cue: 'offenes „und“ (Beispiele)', acceptedAnswers: ['や'], acceptedKana: ['や'],
    displayAnswer: 'や', hint: 'Wegen など ist es eine offene Aufzählung.', explanationDe: 'や passt perfekt zu など.',
  },
  {
    id: 'ex-n5-toya-3', grammarId: 'n5-to-ya', type: 'puzzle',
    promptDe: 'Baue: „Kaffee und Kuchen“', tokens: ['コーヒー', 'と', 'ケーキ'], distractor: 'を',
    hint: 'Nomen A + と + Nomen B.', explanationDe: 'コーヒーとケーキ = Kaffee und Kuchen.',
  },
  {
    id: 'ex-n5-toya-4', grammarId: 'n5-to-ya', type: 'translate',
    promptDe: 'Schreibe: „Ich habe Äpfel und Bananen gekauft.“', vocabHints: [{ jp: 'りんご', de: 'Apfel' }, { jp: 'バナナ', de: 'Banane' }],
    acceptedAnswers: ['りんごとバナナを買いました'], acceptedKana: ['りんごとばななをかいました'],
    displayAnswer: 'りんごとバナナを買[か]いました。', hint: 'と zwischen den Nomen.', explanationDe: 'Vollständige Aufzählung mit と.',
  },

  // n5-kara-made
  {
    id: 'ex-n5-km-1', grammarId: 'n5-kara-made', type: 'cloze',
    promptDe: '„Von 9 Uhr bis 5 Uhr“', sentenceBefore: '九時[くじ]', sentenceAfter: '五時[ごじ]まで働[はたら]きます。',
    cue: 'von / ab', acceptedAnswers: ['から'], acceptedKana: ['から'],
    displayAnswer: 'から', hint: 'Startpunkt.', explanationDe: 'から markiert den Anfang.',
  },
  {
    id: 'ex-n5-km-2', grammarId: 'n5-kara-made', type: 'cloze',
    promptDe: '„Bis zum Bahnhof gehe ich zu Fuß.“', sentenceBefore: '駅[えき]', sentenceAfter: '歩[ある]きます。',
    cue: 'bis', acceptedAnswers: ['まで'], acceptedKana: ['まで'],
    displayAnswer: 'まで', hint: 'Endpunkt.', explanationDe: 'まで markiert das Ende.',
  },
  {
    id: 'ex-n5-km-3', grammarId: 'n5-kara-made', type: 'puzzle',
    promptDe: 'Baue: „Von Montag bis Freitag“', tokens: ['月曜日[げつようび]', 'から', '金曜日[きんようび]', 'まで'], distractor: 'に',
    hint: 'Start から, Ende まで.', explanationDe: '月曜日[げつようび]から金曜日[きんようび]まで = von Montag bis Freitag.',
  },
  {
    id: 'ex-n5-km-4', grammarId: 'n5-kara-made', type: 'translate',
    promptDe: 'Schreibe: „Von Tokio bis Kyoto“', vocabHints: [{ jp: '東京 (とうきょう)', de: 'Tokio' }, { jp: '京都 (きょうと)', de: 'Kyoto' }],
    acceptedAnswers: ['東京から京都まで'], acceptedKana: ['とうきょうからきょうとまで'],
    displayAnswer: '東京[とうきょう]から京都[きょうと]まで', hint: 'AからBまで.', explanationDe: 'Streckenangabe mit から und まで.',
  },

  // n5-ko-so-a-do
  {
    id: 'ex-n5-kosoado-1', grammarId: 'n5-ko-so-a-do', type: 'cloze',
    promptDe: '„Dieser Laden (hier) ist günstig.“', sentenceBefore: '', sentenceAfter: '店[みせ]は安[やす]いです。',
    cue: 'dieser (+ Nomen)', acceptedAnswers: ['この'], acceptedKana: ['この'],
    displayAnswer: 'この', hint: 'Vor einem Nomen steht この, nicht これ.', explanationDe: 'この steht immer direkt vor einem Nomen.',
  },
  {
    id: 'ex-n5-kosoado-2', grammarId: 'n5-ko-so-a-do', type: 'cloze',
    promptDe: '„Das da drüben ist ein Krankenhaus.“', sentenceBefore: '', sentenceAfter: 'は病院[びょういん]です。',
    cue: 'das dort drüben', acceptedAnswers: ['あれ'], acceptedKana: ['あれ'],
    displayAnswer: 'あれ', hint: 'Weit weg von beiden.', explanationDe: 'あれ steht allein und zeigt auf etwas Entferntes.',
  },
  {
    id: 'ex-n5-kosoado-3', grammarId: 'n5-ko-so-a-do', type: 'fix',
    promptDe: 'Korrigiere das Demonstrativwort.', segments: ['これ', '本[ほん]は', '高[たか]いです。'], errorIndex: 0,
    acceptedFixes: ['この'], acceptedFixesKana: ['この'],
    displayFix: 'この', correctedFullSentence: 'この本[ほん]は高[たか]いです。',
    hint: 'Vor einem Nomen nutzt man この.', explanationDe: 'この本[ほん] ist korrekt, これ本[ほん] ist ungrammatisch.',
  },
  {
    id: 'ex-n5-kosoado-4', grammarId: 'n5-ko-so-a-do', type: 'puzzle',
    promptDe: 'Baue: „Das (bei dir) ist mein Stift.“', tokens: ['それは', '私[わたし]の', 'ペン', 'です。'], distractor: 'その',
    hint: 'Allein vor は steht それ.', explanationDe: 'それ zeigt auf etwas in der Nähe des Zuhörers.',
  },

  // n5-arimasu-imasu
  {
    id: 'ex-n5-ari-1', grammarId: 'n5-arimasu-imasu', type: 'cloze',
    promptDe: '„Im Park ist eine Katze.“', sentenceBefore: '公園[こうえん]に猫[ねこ]が', sentenceAfter: '。',
    cue: 'existieren (Lebewesen)', acceptedAnswers: ['います'], acceptedKana: ['います'],
    displayAnswer: 'います', hint: 'Tiere sind belebt.', explanationDe: 'Für Menschen und Tiere nutzt man います.',
  },
  {
    id: 'ex-n5-ari-2', grammarId: 'n5-arimasu-imasu', type: 'cloze',
    promptDe: '„Auf dem Tisch liegt ein Buch.“', sentenceBefore: '机[つくえ]の上[うえ]に本[ほん]が', sentenceAfter: '。',
    cue: 'existieren (Gegenstand)', acceptedAnswers: ['あります'], acceptedKana: ['あります'],
    displayAnswer: 'あります', hint: 'Bücher sind unbelebt.', explanationDe: 'Für Gegenstände nutzt man あります.',
  },
  {
    id: 'ex-n5-ari-3', grammarId: 'n5-arimasu-imasu', type: 'fix',
    promptDe: 'Korrigiere das Verb.', segments: ['部屋[へや]に', '犬[いぬ]が', 'あります。'], errorIndex: 2,
    acceptedFixes: ['います'], acceptedFixesKana: ['います'],
    displayFix: 'います', correctedFullSentence: '部屋[へや]に犬[いぬ]がいます。',
    hint: 'Ein Hund ist ein Lebewesen.', explanationDe: 'Bei Tieren immer います.',
  },
  {
    id: 'ex-n5-ari-4', grammarId: 'n5-arimasu-imasu', type: 'translate',
    promptDe: 'Schreibe: „In der Schule gibt es Lehrer.“', vocabHints: [{ jp: '学校 (がっこう)', de: 'Schule' }, { jp: '先生 (せんせい)', de: 'Lehrer' }],
    acceptedAnswers: ['学校に先生がいます'], acceptedKana: ['がっこうにせんせいがいます'],
    displayAnswer: '学校[がっこう]に先生[せんせい]がいます。', hint: 'Ortに + Personが + います.', explanationDe: 'Lehrer sind belebt, daher います.',
  },

  // n5-masu-neg
  {
    id: 'ex-n5-mneg-1', grammarId: 'n5-masu-neg', type: 'cloze',
    promptDe: '„Ich trinke keinen Kaffee.“', sentenceBefore: 'コーヒーを飲[の]', sentenceAfter: '。',
    cue: '飲[の]む → nicht trinken (höflich)', acceptedAnswers: ['みません'], acceptedKana: ['みません'],
    displayAnswer: 'みません', hint: 'ます-Stamm + ません.', explanationDe: '飲[の]む → 飲[の]みません.',
  },
  {
    id: 'ex-n5-mneg-2', grammarId: 'n5-masu-neg', type: 'cloze',
    promptDe: '„Gestern bin ich nicht gegangen.“', sentenceBefore: '昨日[きのう]は行[い]', sentenceAfter: '。',
    cue: '行[い]く → ging nicht (höflich)', acceptedAnswers: ['きませんでした'], acceptedKana: ['きませんでした'],
    displayAnswer: 'きませんでした', hint: 'ませんでした für Vergangenheit.', explanationDe: '行[い]く → 行[い]きませんでした.',
  },
  {
    id: 'ex-n5-mneg-3', grammarId: 'n5-masu-neg', type: 'translate',
    promptDe: 'Schreibe: „Ich esse kein Fleisch.“', vocabHints: [{ jp: '肉 (にく)', de: 'Fleisch' }, { jp: '食べる (たべる)', de: 'essen' }],
    acceptedAnswers: ['肉を食べません'], acceptedKana: ['にくをたべません'],
    displayAnswer: '肉[にく]を食[た]べません。', hint: '食[た]べ + ません.', explanationDe: 'Höfliche Verneinung von 食[た]べます.',
  },
  {
    id: 'ex-n5-mneg-4', grammarId: 'n5-masu-neg', type: 'puzzle',
    promptDe: 'Baue: „Ich habe nicht geschlafen.“', tokens: ['私[わたし]は', '寝[ね]', 'ませんでした。'], distractor: 'ないでした',
    hint: 'Stamm + ませんでした.', explanationDe: '寝[ね]ませんでした = habe nicht geschlafen.',
  },

  // n5-mashou
  {
    id: 'ex-n5-mashou-1', grammarId: 'n5-mashou', type: 'cloze',
    promptDe: '„Lass uns kurz Pause machen!“', sentenceBefore: '少[すこ]し休[やす]', sentenceAfter: '。',
    cue: '休[やす]む → Lass uns …', acceptedAnswers: ['みましょう'], acceptedKana: ['みましょう'],
    displayAnswer: 'みましょう', hint: 'ます-Stamm + ましょう.', explanationDe: '休[やす]む → 休[やす]みましょう.',
  },
  {
    id: 'ex-n5-mashou-2', grammarId: 'n5-mashou', type: 'translate',
    promptDe: 'Schreibe: „Soll ich helfen?“', vocabHints: [{ jp: '手伝う (てつだう)', de: 'helfen' }],
    acceptedAnswers: ['手伝いましょうか'], acceptedKana: ['てつだいましょうか'],
    displayAnswer: '手伝[てつだ]いましょうか。', hint: 'Stamm + ましょうか.', explanationDe: 'Mit ましょうか bietest du höflich Hilfe an.',
  },
  {
    id: 'ex-n5-mashou-3', grammarId: 'n5-mashou', type: 'puzzle',
    promptDe: 'Baue: „Lass uns nach Hause gehen.“', tokens: ['家[いえ]に', '帰[かえ]り', 'ましょう。'], distractor: 'ますか',
    hint: 'Vorschlag mit ましょう.', explanationDe: '帰[かえ]りましょう = lass uns heimgehen.',
  },
  {
    id: 'ex-n5-mashou-4', grammarId: 'n5-mashou', type: 'dialogue',
    contextDe: 'Dein Freund trägt eine sehr schwere Tasche.', speakerA: { name: 'Freund', jp: 'この荷物[にもつ]、重[おも]いなあ。', de: 'Dieses Gepäck ist schwer.' },
    replyGoalDe: 'Biete an: „Soll ich es tragen?“', vocabHints: [{ jp: '持つ (もつ)', de: 'tragen / halten' }],
    acceptedAnswers: ['持ちましょうか', '荷物を持ちましょうか'], acceptedKana: ['もちましょうか', 'にもつをもちましょうか'],
    displayAnswer: '持[も]ちましょうか。', hint: '持[も]つ → 持[も]ちましょうか.', explanationDe: 'Eine sehr höfliche und natürliche Hilfsangebote-Form.',
  },

  // n5-masen-ka
  {
    id: 'ex-n5-masenka-1', grammarId: 'n5-masen-ka', type: 'cloze',
    promptDe: '„Möchtest du zusammen essen?“', sentenceBefore: '一緒[いっしょ]に食[た]べ', sentenceAfter: '。',
    cue: 'höfliche Einladung', acceptedAnswers: ['ませんか'], acceptedKana: ['ませんか'],
    displayAnswer: 'ませんか', hint: 'Stamm + ませんか.', explanationDe: '食[た]べませんか lädt höflich ein.',
  },
  {
    id: 'ex-n5-masenka-2', grammarId: 'n5-masen-ka', type: 'translate',
    promptDe: 'Schreibe: „Möchtest du ins Café gehen?“', vocabHints: [{ jp: 'カフェ', de: 'Café' }, { jp: '行く (いく)', de: 'gehen' }],
    acceptedAnswers: ['カフェに行きませんか', 'カフェへ行きませんか'], acceptedKana: ['かふぇにいきませんか', 'かふぇへいきませんか'],
    displayAnswer: 'カフェに行[い]きませんか。', hint: '行[い]き + ませんか.', explanationDe: 'Sehr höfliche Einladung.',
  },
  {
    id: 'ex-n5-masenka-3', grammarId: 'n5-masen-ka', type: 'puzzle',
    promptDe: 'Baue: „Schauen wir zusammen einen Film?“', tokens: ['一緒[いっしょ]に', '映画[えいが]を', '見[み]ませんか。'], distractor: '見[み]ますか',
    hint: 'Einladung mit ませんか.', explanationDe: '見[み]ませんか klingt deutlich einladender als 見[み]ますか.',
  },
  {
    id: 'ex-n5-masenka-4', grammarId: 'n5-masen-ka', type: 'dialogue',
    contextDe: 'Du möchtest am Sonntag mit einem Freund Kaffee trinken.', speakerA: { name: 'Freund', jp: '日曜日[にちようび]は暇[ひま]ですよ。', de: 'Am Sonntag habe ich frei.' },
    replyGoalDe: 'Lade ein: „Wollen wir Kaffee trinken?“', vocabHints: [{ jp: 'コーヒー', de: 'Kaffee' }, { jp: '飲む (のむ)', de: 'trinken' }],
    acceptedAnswers: ['コーヒーを飲みませんか', '一緒にコーヒーを飲みませんか'], acceptedKana: ['こーひーをのみませんか', 'いっしょにこーひーをのみませんか'],
    displayAnswer: 'コーヒーを飲[の]みませんか。', hint: '飲[の]みませんか.', explanationDe: 'Perfekt für spontane Einladungen.',
  },

  // n5-ga-but
  {
    id: 'ex-n5-gabut-1', grammarId: 'n5-ga-but', type: 'cloze',
    promptDe: '„Es ist schwer, aber interessant.“', sentenceBefore: '難[むずか]しいです', sentenceAfter: '、面白[おもしろ]いです。',
    cue: 'aber (höflich)', acceptedAnswers: ['が', 'けど'], acceptedKana: ['が', 'けど'],
    displayAnswer: 'が', hint: 'Nach です steht が oder けど.', explanationDe: 'ですが verbindet zwei Sätze mit Kontrast.',
  },
  {
    id: 'ex-n5-gabut-2', grammarId: 'n5-ga-but', type: 'puzzle',
    promptDe: 'Baue: „Es ist teuer, aber lecker.“', tokens: ['高[たか]い', 'けど、', 'おいしいです。'], distractor: 'から',
    hint: 'Kontrast mit けど.', explanationDe: 'けど ist im Alltag sehr natürlich.',
  },
  {
    id: 'ex-n5-gabut-3', grammarId: 'n5-ga-but', type: 'translate',
    promptDe: 'Schreibe: „Es ist klein, aber bequem.“', vocabHints: [{ jp: '小さい (ちいさい)', de: 'klein' }, { jp: '便利 (べんり)', de: 'bequem/praktisch' }],
    acceptedAnswers: ['小さいですが便利です', '小さいけど便利です'], acceptedKana: ['ちいさいですがべんりです', 'ちいさいけどべんりです'],
    displayAnswer: '小[ちい]さいですが、便利[べんり]です。', hint: 'が oder けど.', explanationDe: 'Beide Varianten sind korrekt.',
  },
  {
    id: 'ex-n5-gabut-4', grammarId: 'n5-ga-but', type: 'fix',
    promptDe: 'Korrigiere den falschen Verbinder.', segments: ['安[やす]いです', 'ので', 'あまりおいしくないです。'], errorIndex: 1,
    acceptedFixes: ['が', 'けど'], acceptedFixesKana: ['が', 'けど'],
    displayFix: 'が', correctedFullSentence: '安[やす]いですが、あまりおいしくないです。',
    hint: 'Hier liegt ein Kontrast vor, kein Grund.', explanationDe: 'が drückt den Gegensatz aus.',
  },

  // n5-suki-kirai
  {
    id: 'ex-n5-suki-1', grammarId: 'n5-suki-kirai', type: 'cloze',
    promptDe: '„Ich mag Musik.“', sentenceBefore: '音楽[おんがく]', sentenceAfter: '好[す]きです。',
    cue: 'Partikel vor 好[す]き', acceptedAnswers: ['が'], acceptedKana: ['が'],
    displayAnswer: 'が', hint: 'Nicht を!', explanationDe: '好[す]き und 嫌[きら]い verlangen immer が.',
  },
  {
    id: 'ex-n5-suki-2', grammarId: 'n5-suki-kirai', type: 'translate',
    promptDe: 'Schreibe: „Ich mag Katzen.“', vocabHints: [{ jp: '猫 (ねこ)', de: 'Katze' }, { jp: '好き (すき)', de: 'mögen' }],
    acceptedAnswers: ['猫が好きです', '私は猫が好きです'], acceptedKana: ['ねこがすきです', 'わたしはねこがすきです'],
    displayAnswer: '猫[ねこ]が好[す]きです。', hint: 'Nomen + が好[す]きです.', explanationDe: 'Das gemochte Objekt steht mit が.',
  },
  {
    id: 'ex-n5-suki-3', grammarId: 'n5-suki-kirai', type: 'puzzle',
    promptDe: 'Baue: „Ich mag Regen nicht.“', tokens: ['雨[あめ]が', '嫌[きら]い', 'です。'], distractor: 'を',
    hint: '嫌[きら]い nutzt ebenfalls が.', explanationDe: '雨[あめ]が嫌[きら]いです = Ich mag Regen nicht.',
  },
  {
    id: 'ex-n5-suki-4', grammarId: 'n5-suki-kirai', type: 'fix',
    promptDe: 'Korrigiere die Partikel.', segments: ['寿司[すし]', 'を', '好[す]きです。'], errorIndex: 1,
    acceptedFixes: ['が'], acceptedFixesKana: ['が'],
    displayFix: 'が', correctedFullSentence: '寿司[すし]が好[す]きです。',
    hint: '好[す]き ist ein な-Adjektiv, kein transitives Verb.', explanationDe: 'Immer が vor 好[す]き verwenden.',
  },

  // n5-jouzu-heta
  {
    id: 'ex-n5-jouzu-1', grammarId: 'n5-jouzu-heta', type: 'cloze',
    promptDe: '„Meine Schwester kocht gut.“', sentenceBefore: '妹[いもうと]は料理[りょうり]が', sentenceAfter: 'です。',
    cue: 'gut in / geschickt', acceptedAnswers: ['上手', 'じょうず'], acceptedKana: ['じょうず'],
    displayAnswer: '上手[じょうず]', hint: 'Gegenteil von 下手[へた].', explanationDe: '料理[りょうり]が上手[じょうず]です = kann gut kochen.',
  },
  {
    id: 'ex-n5-jouzu-2', grammarId: 'n5-jouzu-heta', type: 'cloze',
    promptDe: '„Ich singe schlecht.“', sentenceBefore: '私[わたし]は歌[うた]が', sentenceAfter: 'です。',
    cue: 'schlecht in / ungeschickt', acceptedAnswers: ['下手', 'へた'], acceptedKana: ['へた'],
    displayAnswer: '下手[へた]', hint: 'Gegenteil von 上手[じょうず].', explanationDe: '歌[うた]が下手[へた]です = kann nicht gut singen.',
  },
  {
    id: 'ex-n5-jouzu-3', grammarId: 'n5-jouzu-heta', type: 'puzzle',
    promptDe: 'Baue: „Sie spricht gut Japanisch.“', tokens: ['彼女[かのじょ]は', '日本語[にほんご]が', '上手[じょうず]です。'], distractor: 'を',
    hint: 'Fähigkeiten immer mit が.', explanationDe: '日本語[にほんご]が上手[じょうず]です.',
  },
  {
    id: 'ex-n5-jouzu-4', grammarId: 'n5-jouzu-heta', type: 'translate',
    promptDe: 'Schreibe: „Ich bin schlecht im Zeichnen.“', vocabHints: [{ jp: '絵 (え)', de: 'Bild/Zeichnen' }, { jp: '下手 (へた)', de: 'schlecht in' }],
    acceptedAnswers: ['絵が下手です', '私は絵が下手です'], acceptedKana: ['えがへたです', 'わたしはえがへたです'],
    displayAnswer: '絵[え]が下手[へた]です。', hint: 'Nomen + が下手[へた]です.', explanationDe: '下手[へた] wird mit が verbunden.',
  },

  // n5-hoshii
  {
    id: 'ex-n5-hoshii-1', grammarId: 'n5-hoshii', type: 'cloze',
    promptDe: '„Ich möchte ein neues Auto.“', sentenceBefore: '新[あたら]しい車[くるま]が', sentenceAfter: 'です。',
    cue: 'haben wollen', acceptedAnswers: ['ほしい', '欲しい'], acceptedKana: ['ほしい'],
    displayAnswer: 'ほしい', hint: 'Für Dinge nutzt man ほしい, nicht たい.', explanationDe: 'Nomen + がほしいです.',
  },
  {
    id: 'ex-n5-hoshii-2', grammarId: 'n5-hoshii', type: 'translate',
    promptDe: 'Schreibe: „Ich möchte Zeit.“', vocabHints: [{ jp: '時間 (じかん)', de: 'Zeit' }],
    acceptedAnswers: ['時間がほしいです', '時間が欲しいです'], acceptedKana: ['じかんがほしいです'],
    displayAnswer: '時間[じかん]がほしいです。', hint: 'Nomen + がほしいです.', explanationDe: 'ほしい verhält sich wie ein い-Adjektiv.',
  },
  {
    id: 'ex-n5-hoshii-3', grammarId: 'n5-hoshii', type: 'puzzle',
    promptDe: 'Baue: „Ich möchte keinen Regen.“', tokens: ['雨[あめ]は', 'ほしくない', 'です。'], distractor: 'たい',
    hint: 'Verneinung wie い-Adjektiv.', explanationDe: 'ほしい → ほしくないです.',
  },
  {
    id: 'ex-n5-hoshii-4', grammarId: 'n5-hoshii', type: 'fix',
    promptDe: 'Korrigiere die Partikel.', segments: ['新[あたら]しい', '靴[くつ]を', 'ほしいです。'], errorIndex: 1,
    acceptedFixes: ['靴が'], acceptedFixesKana: ['くつが'],
    displayFix: '靴が', correctedFullSentence: '新[あたら]しい靴[くつ]がほしいです。',
    hint: 'Vor ほしい steht が.', explanationDe: '靴[くつ]がほしいです ist korrekt.',
  },

  // n5-yori-no-hou
  {
    id: 'ex-n5-yori-1', grammarId: 'n5-yori-no-hou', type: 'cloze',
    promptDe: '„Der Zug ist schneller als der Bus.“', sentenceBefore: 'バス', sentenceAfter: '電車[でんしゃ]のほうが速[はや]いです。',
    cue: 'als (Vergleich)', acceptedAnswers: ['より'], acceptedKana: ['より'],
    displayAnswer: 'より', hint: 'Markiert den Vergleichswert.', explanationDe: 'AよりBのほうが = B ist … als A.',
  },
  {
    id: 'ex-n5-yori-2', grammarId: 'n5-yori-no-hou', type: 'puzzle',
    promptDe: 'Baue: „Ich mag den Winter lieber als den Sommer.“', tokens: ['夏[なつ]より', '冬[ふゆ]のほうが', '好[す]きです。'], distractor: '一番[いちばん]',
    hint: 'より zuerst, のほうが danach.', explanationDe: '夏[なつ]より冬[ふゆ]のほうが好[す]きです.',
  },
  {
    id: 'ex-n5-yori-3', grammarId: 'n5-yori-no-hou', type: 'translate',
    promptDe: 'Schreibe: „Tee ist günstiger als Kaffee.“', vocabHints: [{ jp: 'コーヒー', de: 'Kaffee' }, { jp: 'お茶 (おちゃ)', de: 'Tee' }, { jp: '安い (やすい)', de: 'günstig' }],
    acceptedAnswers: ['コーヒーよりお茶のほうが安いです', 'お茶のほうがコーヒーより安いです'], acceptedKana: ['こーひーよりおちゃのほうがやすいです', 'おちゃのほうがこーひーよりやすいです'],
    displayAnswer: 'コーヒーよりお茶[ちゃ]のほうが安[やす]いです。', hint: 'AよりBのほうが〜.', explanationDe: 'Klassischer Vergleichssatz.',
  },
  {
    id: 'ex-n5-yori-4', grammarId: 'n5-yori-no-hou', type: 'fix',
    promptDe: 'Korrigiere den Vergleich.', segments: ['犬[いぬ]より', '猫[ねこ]', 'をほうが', '好[す]きです。'], errorIndex: 2,
    acceptedFixes: ['のほうが'], acceptedFixesKana: ['のほうが'],
    displayFix: 'のほうが', correctedFullSentence: '犬[いぬ]より猫[ねこ]のほうが好[す]きです。',
    hint: 'Immer のほうが.', explanationDe: '猫[ねこ]のほうが = Katzen (auf der Seite von).',
  },

  // n5-ichiban
  {
    id: 'ex-n5-ichiban-1', grammarId: 'n5-ichiban', type: 'cloze',
    promptDe: '„In Japan ist Tokio am größten.“', sentenceBefore: '日本[にほん]で東京[とうきょう]が', sentenceAfter: '大[おお]きいです。',
    cue: 'am meisten / Nummer 1', acceptedAnswers: ['一番', 'いちばん'], acceptedKana: ['いちばん'],
    displayAnswer: '一番[いちばん]', hint: 'Superlativ-Wort.', explanationDe: '一番[いちばん] steht direkt vor dem Adjektiv.',
  },
  {
    id: 'ex-n5-ichiban-2', grammarId: 'n5-ichiban', type: 'puzzle',
    promptDe: 'Baue: „Von den Jahreszeiten mag ich den Herbst am liebsten.“', tokens: ['季節[きせつ]の中[なか]で', '秋[あき]が', '一番[いちばん]好[す]きです。'], distractor: 'より',
    hint: 'Gruppe + の中[なか]で.', explanationDe: '季節[きせつ]の中[なか]で秋[あき]が一番[いちばん]好[す]きです.',
  },
  {
    id: 'ex-n5-ichiban-3', grammarId: 'n5-ichiban', type: 'translate',
    promptDe: 'Schreibe: „Ich mag Ramen am liebsten.“', vocabHints: [{ jp: 'ラーメン', de: 'Ramen' }, { jp: '一番 (いちばん)', de: 'am meisten' }],
    acceptedAnswers: ['ラーメンが一番好きです'], acceptedKana: ['らーめんがいちばんすきです'],
    displayAnswer: 'ラーメンが一番[いちばん]好[す]きです。', hint: 'Nomen + が一番[いちばん]好[す]きです.', explanationDe: 'Kurzform ohne の中[なか]で ist sehr üblich.',
  },
  {
    id: 'ex-n5-ichiban-4', grammarId: 'n5-ichiban', type: 'cloze',
    promptDe: '„Was magst du von den Früchten am liebsten?“', sentenceBefore: '果物[くだもの]の', sentenceAfter: '何[なに]が一番[いちばん]好[す]きですか。',
    cue: 'unter / innerhalb von', acceptedAnswers: ['中で', 'なかで'], acceptedKana: ['なかで'],
    displayAnswer: '中[なか]で', hint: 'の + 中[なか]で.', explanationDe: '果物[くだもの]の中[なか]で = unter den Früchten.',
  },

  // n5-ni-iku
  {
    id: 'ex-n5-niiku-1', grammarId: 'n5-ni-iku', type: 'cloze',
    promptDe: '„Ich gehe ins Kaufhaus einkaufen.“', sentenceBefore: 'デパートへ買[か]い物[もの]', sentenceAfter: '行[い]きます。',
    cue: 'Zweckpartikel', acceptedAnswers: ['に'], acceptedKana: ['に'],
    displayAnswer: 'に', hint: 'Verb-Stamm / Nomen + に + 行[い]く.', explanationDe: 'に markiert das Ziel/den Zweck einer Bewegung.',
  },
  {
    id: 'ex-n5-niiku-2', grammarId: 'n5-ni-iku', type: 'translate',
    promptDe: 'Schreibe: „Ich gehe einen Film schauen.“', vocabHints: [{ jp: '映画 (えいが)', de: 'Film' }, { jp: '見る (みる)', de: 'sehen' }],
    acceptedAnswers: ['映画を見に行きます'], acceptedKana: ['えいがをみにいきます'],
    displayAnswer: '映画[えいが]を見[み]に行[い]きます。', hint: 'Stamm von 見[み]る + に行[い]きます.', explanationDe: '見[み]に行[い]く = hingehen, um zu sehen.',
  },
  {
    id: 'ex-n5-niiku-3', grammarId: 'n5-ni-iku', type: 'puzzle',
    promptDe: 'Baue: „Ich bin nach Japan zum Lernen gekommen.“', tokens: ['日本[にほん]へ', '勉強[べんきょう]に', '来[き]ました。'], distractor: 'で',
    hint: 'Zweck mit に.', explanationDe: '勉強[べんきょう]に来[き]ました = kam zum Lernen.',
  },
  {
    id: 'ex-n5-niiku-4', grammarId: 'n5-ni-iku', type: 'fix',
    promptDe: 'Korrigiere die Zweckform.', segments: ['本[ほん]を', '買[か]って', 'に行[い]きます。'], errorIndex: 1,
    acceptedFixes: ['買い'], acceptedFixesKana: ['かい'],
    displayFix: '買い', correctedFullSentence: '本[ほん]を買[か]いに行[い]きます。',
    hint: 'Vor に行[い]く steht der ます-Stamm.', explanationDe: '買[か]う → 買[か]いに行[い]く.',
  },

  // n5-te-kara
  {
    id: 'ex-n5-tekara-1', grammarId: 'n5-te-kara', type: 'cloze',
    promptDe: '„Nachdem ich mir die Hände gewaschen habe, esse ich.“', sentenceBefore: '手[て]を洗[あら]って', sentenceAfter: '、食[た]べます。',
    cue: 'nachdem', acceptedAnswers: ['から'], acceptedKana: ['から'],
    displayAnswer: 'から', hint: 'て-Form + から.', explanationDe: 'てから drückt eine klare Abfolge aus.',
  },
  {
    id: 'ex-n5-tekara-2', grammarId: 'n5-te-kara', type: 'translate',
    promptDe: 'Schreibe: „Nach dem Aufstehen trinke ich Kaffee.“', vocabHints: [{ jp: '起きる (おきる)', de: 'aufstehen' }, { jp: 'コーヒー', de: 'Kaffee' }],
    acceptedAnswers: ['起きてからコーヒーを飲みます'], acceptedKana: ['おきてからこーひーをのみます'],
    displayAnswer: '起[お]きてからコーヒーを飲[の]みます。', hint: '起[お]きてから + Satz.', explanationDe: 'Erst aufstehen, dann Kaffee trinken.',
  },
  {
    id: 'ex-n5-tekara-3', grammarId: 'n5-te-kara', type: 'puzzle',
    promptDe: 'Baue: „Nachdem die Arbeit vorbei ist, gehe ich heim.“', tokens: ['仕事[しごと]が', '終[お]わってから、', '帰[かえ]ります。'], distractor: '前[まえ]に',
    hint: 'A abgeschlossen → B.', explanationDe: '終[お]わってから = nachdem es vorbei ist.',
  },
  {
    id: 'ex-n5-tekara-4', grammarId: 'n5-te-kara', type: 'fix',
    promptDe: 'Korrigiere die Verbform vor から.', segments: ['本[ほん]を', '読[よ]む', 'から寝[ね]ます。'], errorIndex: 1,
    acceptedFixes: ['読んで'], acceptedFixesKana: ['よんで'],
    displayFix: '読んで', correctedFullSentence: '本[ほん]を読[よ]んでから寝[ね]ます。',
    hint: 'Für „nachdem“ braucht man die て-Form.', explanationDe: '読[よ]む → 読[よ]んでから.',
  },

  // n5-tari-tari
  {
    id: 'ex-n5-tari-1', grammarId: 'n5-tari-tari', type: 'cloze',
    promptDe: '„Ich lese u. a. Bücher und schaue Filme.“', sentenceBefore: '本[ほん]を読[よ]んだり、映画[えいが]を見[み]', sentenceAfter: 'します。',
    cue: '〜たり (2. Verb)', acceptedAnswers: ['たり'], acceptedKana: ['たり'],
    displayAnswer: 'たり', hint: 'た-Form + り.', explanationDe: 'Beide Beispiel-Verben bekommen たり.',
  },
  {
    id: 'ex-n5-tari-2', grammarId: 'n5-tari-tari', type: 'puzzle',
    promptDe: 'Baue: „Ich habe u. a. geputzt und gewaschen.“', tokens: ['掃除[そうじ]したり、', '洗濯[せんたく]したり', 'しました。'], distractor: 'て',
    hint: 'Zeitform nur am Ende.', explanationDe: '〜たり〜たりしました.',
  },
  {
    id: 'ex-n5-tari-3', grammarId: 'n5-tari-tari', type: 'translate',
    promptDe: 'Schreibe: „Ich esse und trinke (u. a.).“', vocabHints: [{ jp: '食べる (たべる)', de: 'essen' }, { jp: '飲む (のむ)', de: 'trinken' }],
    acceptedAnswers: ['食べたり飲んだりします'], acceptedKana: ['たべたりのんだりします'],
    displayAnswer: '食[た]べたり飲[の]んだりします。', hint: '〜たり〜たりします.', explanationDe: 'Aufzählung von Beispielhandlungen.',
  },
  {
    id: 'ex-n5-tari-4', grammarId: 'n5-tari-tari', type: 'fix',
    promptDe: 'Korrigiere die Aufzählung.', segments: ['本[ほん]を', '読[よ]みたり、', '寝[ね]たりします。'], errorIndex: 1,
    acceptedFixes: ['読んだり'], acceptedFixesKana: ['よんだり'],
    displayFix: '読んだり', correctedFullSentence: '本[ほん]を読[よ]んだり、寝[ね]たりします。',
    hint: 'Immer aus der た-Form bilden.', explanationDe: '読[よ]む → 読[よ]んだ → 読[よ]んだり.',
  },

  // n5-no-ga-verb
  {
    id: 'ex-n5-noga-1', grammarId: 'n5-no-ga-verb', type: 'cloze',
    promptDe: '„Ich mache gerne Fotos.“', sentenceBefore: '写真[しゃしん]を撮[と]る', sentenceAfter: 'が好[す]きです。',
    cue: 'Nominalisierer', acceptedAnswers: ['の', 'こと'], acceptedKana: ['の', 'こと'],
    displayAnswer: 'の', hint: 'Macht aus dem Verb ein Nomen.', explanationDe: 'Verb + のが好[す]きです.',
  },
  {
    id: 'ex-n5-noga-2', grammarId: 'n5-no-ga-verb', type: 'translate',
    promptDe: 'Schreibe: „Ich lese gerne Bücher.“', vocabHints: [{ jp: '本 (ほん)', de: 'Buch' }, { jp: '読む (よむ)', de: 'lesen' }],
    acceptedAnswers: ['本を読むのが好きです', '本を読むことが好きです'], acceptedKana: ['ほんをよむのがすきです', 'ほんをよむことがすきです'],
    displayAnswer: '本[ほん]を読[よ]むのが好[す]きです。', hint: 'Grundform + のが好[す]きです.', explanationDe: 'の nominalisiert das Verb 読[よ]む.',
  },
  {
    id: 'ex-n5-noga-3', grammarId: 'n5-no-ga-verb', type: 'puzzle',
    promptDe: 'Baue: „Er läuft schnell.“', tokens: ['彼[かれ]は', '走[はし]るのが', '速[はや]いです。'], distractor: 'を',
    hint: 'Verb + のが + Adjektiv.', explanationDe: '走[はし]るのが速[はや]いです.',
  },
  {
    id: 'ex-n5-noga-4', grammarId: 'n5-no-ga-verb', type: 'fix',
    promptDe: 'Korrigiere den fehlenden Nominalisierer.', segments: ['泳[およ]ぐ', 'が', '好[す]きです。'], errorIndex: 0,
    acceptedFixes: ['泳ぐの'], acceptedFixesKana: ['およぐの'],
    displayFix: '泳ぐの', correctedFullSentence: '泳[およ]ぐのが好[す]きです。',
    hint: 'Ein Verb kann nicht direkt vor が stehen.', explanationDe: 'Immer の einfügen: 泳[およ]ぐのが好[す]きです.',
  },

  // n5-plain-to-omou
  {
    id: 'ex-n5-omou-1', grammarId: 'n5-plain-to-omou', type: 'cloze',
    promptDe: '„Ich denke, morgen wird es sonnig.“', sentenceBefore: '明日[あした]は晴[は]れる', sentenceAfter: '思[おも]います。',
    cue: 'dass (Zitatpartikel)', acceptedAnswers: ['と'], acceptedKana: ['と'],
    displayAnswer: 'と', hint: 'Grundform + と + 思[おも]います.', explanationDe: 'と leitet den Gedanken ein.',
  },
  {
    id: 'ex-n5-omou-2', grammarId: 'n5-plain-to-omou', type: 'translate',
    promptDe: 'Schreibe: „Ich denke, es ist lecker.“', vocabHints: [{ jp: 'おいしい', de: 'lecker' }],
    acceptedAnswers: ['おいしいと思います'], acceptedKana: ['おいしいとおもいます'],
    displayAnswer: 'おいしいと思[おも]います。', hint: 'い-Adj + と思[おも]います.', explanationDe: 'い-Adjektive bleiben ohne だ vor と.',
  },
  {
    id: 'ex-n5-omou-3', grammarId: 'n5-plain-to-omou', type: 'puzzle',
    promptDe: 'Baue: „Ich finde, es ist praktisch.“', tokens: ['便利[べんり]だ', 'と', '思[おも]います。'], distractor: 'です',
    hint: 'な-Adjektive brauchen だ vor と.', explanationDe: '便利[べんり]だと思[おも]います.',
  },
  {
    id: 'ex-n5-omou-4', grammarId: 'n5-plain-to-omou', type: 'fix',
    promptDe: 'Korrigiere die Form vor と.', segments: ['明日[あした]は', '雨[あめ]です', 'と思[おも]います。'], errorIndex: 1,
    acceptedFixes: ['雨だ'], acceptedFixesKana: ['あめだ'],
    displayFix: '雨だ', correctedFullSentence: '明日[あした]は雨[あめ]だと思[おも]います。',
    hint: 'Grundform (だ) statt です.', explanationDe: 'Vor と思[おも]います steht bei Nomen だ.',
  },

  // n5-toki
  {
    id: 'ex-n5-toki-1', grammarId: 'n5-toki', type: 'cloze',
    promptDe: '„Wenn ich frei habe, höre ich Musik.“', sentenceBefore: '暇[ひま]な', sentenceAfter: '、音楽[おんがく]を聞[き]きます。',
    cue: 'wenn / als', acceptedAnswers: ['とき', '時'], acceptedKana: ['とき'],
    displayAnswer: 'とき', hint: 'な-Adj + な + とき.', explanationDe: '暇[ひま]なとき = wenn ich frei habe.',
  },
  {
    id: 'ex-n5-toki-2', grammarId: 'n5-toki', type: 'puzzle',
    promptDe: 'Baue: „Wenn ich müde bin, schlafe ich.“', tokens: ['疲[つか]れた', 'とき、', '寝[ね]ます。'], distractor: 'で',
    hint: 'た-Form + とき.', explanationDe: '疲[つか]れたとき = wenn ich müde bin.',
  },
  {
    id: 'ex-n5-toki-3', grammarId: 'n5-toki', type: 'translate',
    promptDe: 'Schreibe: „Wenn ich krank bin, nehme ich Medizin.“', vocabHints: [{ jp: '病気 (びょうき)', de: 'Krankheit' }, { jp: '薬 (くすり)', de: 'Medizin' }],
    acceptedAnswers: ['病気のとき薬を飲みます', '病気の時薬を飲みます'], acceptedKana: ['びょうきのときくすりをのみます'],
    displayAnswer: '病気[びょうき]のとき、薬[くすり]を飲[の]みます。', hint: 'Nomen + の + とき.', explanationDe: 'Bei Nomen immer の vor とき.',
  },
  {
    id: 'ex-n5-toki-4', grammarId: 'n5-toki', type: 'fix',
    promptDe: 'Korrigiere die Verbindung vor とき.', segments: ['子供[こども]', 'だ', 'とき、よく泳[およ]ぎました。'], errorIndex: 1,
    acceptedFixes: ['の'], acceptedFixesKana: ['の'],
    displayFix: 'の', correctedFullSentence: '子供[こども]のとき、よく泳[およ]ぎました。',
    hint: 'Vor とき verbindet man Nomen mit の.', explanationDe: '子供[こども]のとき = als ich ein Kind war.',
  },

  // n5-dake-shika
  {
    id: 'ex-n5-dake-1', grammarId: 'n5-dake-shika', type: 'cloze',
    promptDe: '„Bitte warte nur 5 Minuten.“', sentenceBefore: '五分[ごふん]', sentenceAfter: '待[ま]ってください。',
    cue: 'nur (neutral/positiv)', acceptedAnswers: ['だけ'], acceptedKana: ['だけ'],
    displayAnswer: 'だけ', hint: 'Positiver Satz → だけ.', explanationDe: '五分[ごふん]だけ待[ま]ってください.',
  },
  {
    id: 'ex-n5-dake-2', grammarId: 'n5-dake-shika', type: 'cloze',
    promptDe: '„Ich habe leider nur 10 Minuten.“', sentenceBefore: '十分[じゅっぷん]', sentenceAfter: 'ありません。',
    cue: 'nur (mit Verneinung)', acceptedAnswers: ['しか'], acceptedKana: ['しか'],
    displayAnswer: 'しか', hint: 'Mit ありません steht immer しか.', explanationDe: 'しか verlangt eine negative Verbform.',
  },
  {
    id: 'ex-n5-dake-3', grammarId: 'n5-dake-shika', type: 'fix',
    promptDe: 'Korrigiere die Partikel: „Es gibt nur Wasser.“', segments: ['水[みず]', 'だけ', 'ありません。'], errorIndex: 1,
    acceptedFixes: ['しか'], acceptedFixesKana: ['しか'],
    displayFix: 'しか', correctedFullSentence: '水[みず]しかありません。',
    hint: 'Bei ありません betont しか „nur“.', explanationDe: '水[みず]しかありません = es gibt bloß Wasser.',
  },
  {
    id: 'ex-n5-dake-4', grammarId: 'n5-dake-shika', type: 'translate',
    promptDe: 'Schreibe: „Ich habe nur ein Buch.“', vocabHints: [{ jp: '本 (ほん)', de: 'Buch' }, { jp: '一冊 (いっさつ)', de: '1 Buch' }],
    acceptedAnswers: ['本が一冊だけあります', '本が一冊しかありません'], acceptedKana: ['ほんがいっさつだけあります', 'ほんがいっさつしかありません'],
    displayAnswer: '本[ほん]が一冊[いっさつ]だけあります。', hint: 'だけ (positiv) oder しか〜ない.', explanationDe: 'Beide Konstruktionen drücken „nur“ korrekt aus.',
  },
];
