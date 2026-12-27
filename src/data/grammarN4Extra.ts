import { Exercise, GrammarPoint } from '../types/grammar';

export const N4_GRAMMAR_EXTRA: GrammarPoint[] = [
  {
    id: 'n4-to-iu',
    level: 'N4',
    category: 'nuance',
    pattern: '〜と言[い]いました / 〜と言[い]う',
    reading: 'といいました / という',
    titleDe: 'Indirekte Rede (zitieren)',
    summaryDe: 'Gibt wieder, was jemand gesagt hat — davor steht immer die einfache Grundform.',
    formation: 'Satz (Grundform) + と + 言[い]いました',
    tipDe: 'Bei Nomen und な-Adjektiven im Präsens ein だ vor と einfügen.',
    examples: [
      { jp: '田中[たなか]さんは明日[あした]来[く]ると言[い]いました。', de: 'Herr Tanaka sagte, er kommt morgen.' },
      { jp: '先生[せんせい]は簡単[かんたん]だと言[い]いました。', de: 'Der Lehrer sagte, es sei einfach.' },
    ],
  },
  {
    id: 'n4-to-conditional',
    level: 'N4',
    category: 'conditions',
    pattern: '〜と (natürliche Folge)',
    reading: 'と',
    titleDe: 'Immer wenn / automatische Folge',
    summaryDe: 'Beschreibt ein unvermeidbares Ergebnis oder eine feste Regel („wenn man A tut, passiert immer B“).',
    formation: 'Verb (Grund-/ない-Form) · い-Adj · な-Adj/Nomenだ + と',
    tipDe: 'Nach と dürfen keine Bitten, Befehle oder Wünsche stehen!',
    examples: [
      { jp: 'このボタンを押[お]すと、切符[きっぷ]が出[で]ます。', de: 'Wenn man diesen Knopf drückt, kommt ein Ticket heraus.' },
      { jp: '春[はる]になると、暖[あたた]かくなります。', de: 'Wenn es Frühling wird, wird es warm.' },
    ],
  },
  {
    id: 'n4-nagara',
    level: 'N4',
    category: 'conditions',
    pattern: '〜ながら',
    reading: 'ながら',
    titleDe: 'Während / gleichzeitig tun',
    summaryDe: 'Drückt aus, dass dieselbe Person zwei Handlungen gleichzeitig ausführt.',
    formation: 'Verb (ます-Stamm) + ながら + Hauptverb',
    tipDe: 'Die wichtigere Haupthandlung steht immer hinten nach ながら.',
    examples: [
      { jp: '音楽[おんがく]を聞[き]きながら勉強[べんきょう]します。', de: 'Ich lerne, während ich Musik höre.' },
      { jp: 'コーヒーを飲[の]みながら新聞[しんぶん]を読[よ]みます。', de: 'Ich lese Zeitung, während ich Kaffee trinke.' },
    ],
  },
  {
    id: 'n4-yasui-nikui',
    level: 'N4',
    category: 'nuance',
    pattern: '〜やすい / 〜にくい',
    reading: 'やすい / にくい',
    titleDe: 'Leicht zu … / schwer zu …',
    summaryDe: 'Hängt an den Verb-Stamm und macht daraus ein い-Adjektiv.',
    formation: 'Verb (ます-Stamm) + やすい / にくい',
    tipDe: 'Beide konjugieren genau wie い-Adjektive: やすくない, にくかった.',
    examples: [
      { jp: 'この漢字[かんじ]は書[か]きやすいです。', de: 'Dieses Kanji ist leicht zu schreiben.' },
      { jp: 'この靴[くつ]は歩[ある]きにくいです。', de: 'Mit diesen Schuhen läuft es sich schwer.' },
    ],
  },
  {
    id: 'n4-sugiru',
    level: 'N4',
    category: 'nuance',
    pattern: '〜すぎる',
    reading: 'すぎる',
    titleDe: 'Zu sehr / übermäßig',
    summaryDe: 'Drückt aus, dass etwas das normale Maß überschreitet („zu viel essen“, „zu teuer“).',
    formation: 'Verb-Stamm / い-Adj (ohne い) / な-Adj + すぎる',
    tipDe: 'すぎる ist ein Ichidan-Verb: 食[た]べすぎました, 高[たか]すぎます.',
    examples: [
      { jp: '昨日[きのう]は食[た]べすぎました。', de: 'Gestern habe ich zu viel gegessen.' },
      { jp: 'この部屋[へや]は寒[さむ]すぎます。', de: 'Dieses Zimmer ist zu kalt.' },
    ],
  },
  {
    id: 'n4-koto-ni-suru',
    level: 'N4',
    category: 'verbs',
    pattern: '〜ことにする',
    reading: 'ことにする',
    titleDe: 'Sich persönlich entscheiden, zu …',
    summaryDe: 'Drückt eine eigene, bewusste Entscheidung aus.',
    formation: 'Verb (Grund-/ない-Form) + ことにします / ことにしました',
    tipDe: 'ことにした = „ich habe beschlossen …“ (z. B. täglich zu lernen).',
    examples: [
      { jp: '毎日[まいにち]運動[うんどう]することにしました。', de: 'Ich habe beschlossen, jeden Tag Sport zu machen.' },
      { jp: '今日[きょう]はお酒[さけ]を飲[の]まないことにします。', de: 'Heute trinke ich keinen Alkohol (Entscheidung).' },
    ],
  },
  {
    id: 'n4-koto-ni-naru',
    level: 'N4',
    category: 'verbs',
    pattern: '〜ことになる',
    reading: 'ことになる',
    titleDe: 'Es wurde entschieden / es ergibt sich',
    summaryDe: 'Beschreibt eine Entscheidung oder Entwicklung, die von außen (Firma, Regeln, Umstände) kommt.',
    formation: 'Verb (Grund-/ない-Form) + ことになります / ことになりました',
    tipDe: 'Vergleiche: ことにする = meine Wahl · ことになる = beschlossen worden.',
    examples: [
      { jp: '来月[らいげつ]日本[にほん]へ行[い]くことになりました。', de: 'Es wurde entschieden, dass ich nächsten Monat nach Japan gehe.' },
      { jp: '明日[あした]は会議[かいぎ]があることになっています。', de: 'Es ist vorgesehen, dass morgen eine Besprechung stattfindet.' },
    ],
  },
  {
    id: 'n4-hazu',
    level: 'N4',
    category: 'nuance',
    pattern: '〜はずだ',
    reading: 'はずだ',
    titleDe: 'Müsste eigentlich / sollte',
    summaryDe: 'Drückt eine begründete Erwartung oder logische Schlussfolgerung aus.',
    formation: 'Verb (Grundform) · い-Adj · な-Adjな · Nomenの + はずです',
    tipDe: 'Stärker als でしょう — du hast einen konkreten Grund für deine Annahme.',
    examples: [
      { jp: '田中[たなか]さんはもう着[つ]いたはずです。', de: 'Herr Tanaka müsste schon angekommen sein.' },
      { jp: '今日[きょう]は日曜[にちよう]なので、銀行[ぎんこう]は休[やす]みのはずです。', de: 'Da heute Sonntag ist, müsste die Bank geschlossen sein.' },
    ],
  },
  {
    id: 'n4-kamoshirenai',
    level: 'N4',
    category: 'nuance',
    pattern: '〜かもしれない',
    reading: 'かもしれない',
    titleDe: 'Vielleicht / möglicherweise',
    summaryDe: 'Zeigt Unsicherheit (etwa 50 % Chance). Höflich: かもしれません.',
    formation: 'Verb/い-Adj (Grundform) · な-Adj/Nomen (ohne だ) + かもしれません',
    tipDe: 'Kein だ vor かもしれません bei Nomen und な-Adjektiven!',
    examples: [
      { jp: '明日[あした]は雨[あめ]かもしれません。', de: 'Morgen regnet es vielleicht.' },
      { jp: '遅[おく]れるかもしれません。', de: 'Ich komme vielleicht zu spät.' },
    ],
  },
  {
    id: 'n4-sou-hearsay',
    level: 'N4',
    category: 'nuance',
    pattern: '〜そうだ (Hörensagen)',
    reading: 'そうだ',
    titleDe: 'Man sagt, dass … / Ich habe gehört',
    summaryDe: 'Gibt Informationen aus zweiter Hand wieder (Nachrichten, Freunde, Wetterbericht).',
    formation: 'Satz (Grundform, inkl. だ bei Nomen/な-Adj) + そうです',
    tipDe: 'Nicht verwechseln mit Stamm+そう (Aussehen)! Hier steht die komplette Grundform davor.',
    examples: [
      { jp: '天気予報[てんきよほう]によると、明日[あした]は雪[ゆき]だそうです。', de: 'Laut Wetterbericht soll es morgen schneien.' },
      { jp: 'あの店[みせ]は安[やす]いそうです。', de: 'Man sagt, dieser Laden ist günstig.' },
    ],
  },
  {
    id: 'n4-mitai',
    level: 'N4',
    category: 'nuance',
    pattern: '〜みたいだ',
    reading: 'みたいだ',
    titleDe: 'Sieht aus wie / scheint, als ob',
    summaryDe: 'Alltagsvariante von 〜ようだ für Vermutungen und Vergleiche.',
    formation: 'Verb/い-Adj (Grundform) · Nomen/な-Adj (ohne だ) + みたいです',
    tipDe: 'Extrem häufig im gesprochenen Japanisch!',
    examples: [
      { jp: '外[そと]は雨[あめ]が降[ふ]っているみたいです。', de: 'Es sieht so aus, als ob es draußen regnet.' },
      { jp: '彼[かれ]は学生[がくせい]みたいです。', de: 'Er scheint Student zu sein.' },
    ],
  },
  {
    id: 'n4-temo',
    level: 'N4',
    category: 'conditions',
    pattern: '〜ても',
    reading: 'ても',
    titleDe: 'Selbst wenn / auch wenn',
    summaryDe: 'Drückt aus, dass B unabhängig von Bedingung A trotzdem passiert.',
    formation: 'Verb (て-Form) · い-Adj (〜くても) · な-Adj/Nomen (〜でも)',
    tipDe: 'Bei Verben aus der ない-Form: 〜なくても („selbst wenn nicht“).',
    examples: [
      { jp: '雨[あめ]が降[ふ]っても、行[い]きます。', de: 'Selbst wenn es regnet, gehe ich hin.' },
      { jp: '高[たか]くても、買[か]いたいです。', de: 'Auch wenn es teuer ist, möchte ich es kaufen.' },
    ],
  },
  {
    id: 'n4-tame-ni',
    level: 'N4',
    category: 'reasons',
    pattern: '〜ために',
    reading: 'ために',
    titleDe: 'Um zu / für (Zweck)',
    summaryDe: 'Gibt einen bewussten Zweck oder das Ziel einer Handlung an.',
    formation: 'Verb (Grundform) / Nomen + の + ために',
    tipDe: 'Vor ために stehen kontrollierbare Handlungen (lernen, sparen, trainieren).',
    examples: [
      { jp: '日本[にほん]へ行[い]くために、貯金[ちょきん]しています。', de: 'Ich spare Geld, um nach Japan zu reisen.' },
      { jp: '健康[けんこう]のために、毎日[まいにち]歩[ある]きます。', de: 'Für meine Gesundheit gehe ich jeden Tag spazieren.' },
    ],
  },
  {
    id: 'n4-you-ni-purpose',
    level: 'N4',
    category: 'reasons',
    pattern: '〜ように (damit)',
    reading: 'ように',
    titleDe: 'Damit (Potential / Zustand / Verneinung)',
    summaryDe: 'Drückt ein Ziel aus, das man nicht direkt erzwingen kann (z. B. verstehen, nicht vergessen).',
    formation: 'Verb (Potential / ない-Form) + ように + Handlung',
    tipDe: 'Regel: ように bei Potential/ない-Form, ために bei absichtlichen Handlungen.',
    examples: [
      { jp: '忘[わす]れないように、メモします。', de: 'Ich mache mir Notizen, damit ich es nicht vergesse.' },
      { jp: '日本語[にほんご]が話[はな]せるように、勉強[べんきょう]します。', de: 'Ich lerne, damit ich Japanisch sprechen kann.' },
    ],
  },
  {
    id: 'n4-ba-hodo',
    level: 'N4',
    category: 'conditions',
    pattern: '〜ば〜ほど',
    reading: 'ば〜ほど',
    titleDe: 'Je mehr …, desto …',
    summaryDe: 'Drückt eine proportionale Steigerung zwischen zwei Aussagen aus.',
    formation: 'Verb/Adj (ば-Form) + Verb/Adj (Grundform) + ほど',
    tipDe: 'Verwende zweimal dasselbe Verb oder Adjektiv: 練習[れんしゅう]すれば練習[れんしゅう]するほど.',
    examples: [
      { jp: '日本語[にほんご]は勉強[べんきょう]すればするほど面白[おもしろ]いです。', de: 'Je mehr man Japanisch lernt, desto interessanter wird es.' },
      { jp: '安[やす]ければ安[やす]いほどいいです。', de: 'Je günstiger, desto besser.' },
    ],
  },
  {
    id: 'n4-te-aru',
    level: 'N4',
    category: 'verbs',
    pattern: '〜てある',
    reading: 'てある',
    titleDe: 'Absichtlicher Zustand (resultierend)',
    summaryDe: 'Zeigt an, dass jemand etwas absichtlich getan hat und das Ergebnis jetzt noch vorliegt.',
    formation: 'Transitives Verb (て-Form) + あります (Objekt oft mit が)',
    tipDe: '窓[まど]が開[あ]いています (offen, neutral) vs. 窓[まど]が開[あ]けてあります (absichtlich geöffnet worden).',
    examples: [
      { jp: '窓[まど]が開[あ]けてあります。', de: 'Das Fenster wurde (absichtlich) offengelassen.' },
      { jp: '机[つくえ]の上[うえ]にメモが置[お]いてあります。', de: 'Auf dem Tisch liegt eine bereitgelegte Notiz.' },
    ],
  },
  {
    id: 'n4-tokoro',
    level: 'N4',
    category: 'conditions',
    pattern: '〜ところだ',
    reading: 'ところだ',
    titleDe: 'Gerade dabei / kurz davor / eben erst',
    summaryDe: 'Markiert genau die Phase einer Handlung je nach Verbform.',
    formation: 'Grundform + ところ (gleich) · ている + ところ (dabei) · た-Form + ところ (eben)',
    tipDe: 'Extrem präzise für Zeitpunkte im Alltag!',
    examples: [
      { jp: '今[いま]から出[で]かけるところです。', de: 'Ich bin gerade dabei loszugehen.' },
      { jp: '今[いま]食[た]べたところです。', de: 'Ich habe gerade eben gegessen.' },
    ],
  },
  {
    id: 'n4-bakari',
    level: 'N4',
    category: 'conditions',
    pattern: '〜たばかり',
    reading: 'たばかり',
    titleDe: 'Gerade erst (gefühlt vor kurzem)',
    summaryDe: 'Betont, dass etwas nach eigenem Empfinden erst vor sehr kurzer Zeit passiert ist.',
    formation: 'Verb (た-Form) + ばかりです',
    tipDe: 'Geht auch für „vor 2 Monaten“, wenn es sich für dich noch frisch anfühlt!',
    examples: [
      { jp: '日本[にほん]に来[き]たばかりです。', de: 'Ich bin gerade erst nach Japan gekommen.' },
      { jp: 'さっき起[お]きたばかりです。', de: 'Ich bin erst vorhin aufgestanden.' },
    ],
  },
  {
    id: 'n4-ka-dou-ka',
    level: 'N4',
    category: 'nuance',
    pattern: '〜かどうか',
    reading: 'かどうか',
    titleDe: 'Ob oder nicht (eingebettete Ja/Nein-Frage)',
    summaryDe: 'Bettet eine Entscheidungsfrage in einen größeren Satz ein („Ich weiß nicht, ob …“).',
    formation: 'Satz (Grundform, ohne だ) + かどうか',
    tipDe: 'Steht oft vor 知[し]っている, 分[わ]かる oder 確認[かくにん]する.',
    examples: [
      { jp: '明日[あした]晴[は]れるかどうか分[わ]かりません。', de: 'Ich weiß nicht, ob es morgen sonnig wird.' },
      { jp: 'おいしいかどうか食[た]べてみます。', de: 'Ich probiere es, ob es lecker ist.' },
    ],
  },
  {
    id: 'n4-question-ka',
    level: 'N4',
    category: 'nuance',
    pattern: '[Fragewort]〜か',
    reading: 'か',
    titleDe: 'Eingebettete W-Frage',
    summaryDe: 'Bettet W-Fragen (wer, was, wo, wann) in Aussagen ein.',
    formation: 'Fragewort + … + Grundform (ohne だ) + か',
    tipDe: '„Ich weiß nicht, wer kommt“ = 誰[だれ]が来[く]るか分[わ]かりません.',
    examples: [
      { jp: '何時[なんじ]に始[はじ]まるか教[おし]えてください。', de: 'Bitte sag mir, um wie viel Uhr es beginnt.' },
      { jp: 'どこへ置[お]いたか忘[わす]れました。', de: 'Ich habe vergessen, wo ich es hingelegt habe.' },
    ],
  },
  {
    id: 'n4-causative-passive',
    level: 'N4',
    category: 'verbs',
    pattern: '〜させられる',
    reading: 'させられる',
    titleDe: 'Kausativ-Passiv (gezwungen werden)',
    summaryDe: 'Drückt aus, dass man von jemandem zu einer Handlung gezwungen oder veranlasst wurde.',
    formation: 'Person + に + Verb (させられる / 〜される)',
    tipDe: 'Godan-Verben (außer auf す) nutzen die kurze Form: 飲[の]まされる, 待[ま]たされる.',
    examples: [
      { jp: '母[はは]に野菜[やさい]を食[た]べさせられました。', de: 'Meine Mutter hat mich gezwungen, Gemüse zu essen.' },
      { jp: '駅[えき]で一時間[いちじかん]待[ま]たされました。', de: 'Ich musste am Bahnhof eine Stunde lang warten.' },
    ],
  },
  {
    id: 'n4-garu',
    level: 'N4',
    category: 'nuance',
    pattern: '〜たがる / 〜がる',
    reading: 'たがる / がる',
    titleDe: 'Gefühle & Wünsche Dritter',
    summaryDe: 'Um Wünsche (たい) oder Gefühle anderer Personen objektiv zu beschreiben, hängt man がる an.',
    formation: 'い-Adj (ohne い) / たい (→ たがる) + がっています',
    tipDe: 'Für die 3. Person im Präsens sagt man fast immer 〜たがっています.',
    examples: [
      { jp: '弟[おとうと]はゲームを買[か]いたがっています。', de: 'Mein jüngerer Bruder möchte ein Spiel kaufen.' },
      { jp: '子供[こども]が犬[いぬ]を怖[こわ]がっています。', de: 'Das Kind hat Angst vor dem Hund.' },
    ],
  },
  {
    id: 'n4-te-itadakemasen-ka',
    level: 'N4',
    category: 'requests',
    pattern: '〜ていただけませんか',
    reading: 'ていただけませんか',
    titleDe: 'Sehr höfliche Bitte',
    summaryDe: 'Deutlich höflicher als てください — ideal gegenüber Lehrern, Kunden oder Fremden.',
    formation: 'Verb (て-Form) + いただけませんか',
    tipDe: 'Im Geschäftsleben und auf Reisen in Japan der Goldstandard für Bitten.',
    examples: [
      { jp: 'もう一度[いちど]言[い]っていただけませんか。', de: 'Könnten Sie das bitte noch einmal sagen?' },
      { jp: 'ここを教[おし]えていただけませんか。', de: 'Könnten Sie mir das hier bitte erklären?' },
    ],
  },
  {
    id: 'n4-sonkeigo',
    level: 'N4',
    category: 'requests',
    pattern: 'お〜になる / いらっしゃる',
    reading: 'お〜になる / いらっしゃる',
    titleDe: 'Sonkeigo (Respektsprache für andere)',
    summaryDe: 'Hebt die Handlungen des Gesprächspartners oder Vorgesetzten respektvoll hervor.',
    formation: 'お + Verb-Stamm + になります · Sonderformen: いらっしゃる, 召[め]し上[あ]がる',
    tipDe: 'Sonkeigo benutzt man NIEMALS für sich selbst!',
    examples: [
      { jp: '社長[しゃちょう]はもうお帰[かえ]りになりました。', de: 'Der Firmenchef ist bereits nach Hause gegangen.' },
      { jp: '先生[せんせい]はいらっしゃいますか。', de: 'Ist der Lehrer anwesend?' },
    ],
  },
  {
    id: 'n4-kenjougo',
    level: 'N4',
    category: 'requests',
    pattern: 'お〜する / いたす・まいる',
    reading: 'お〜する / いたす・まいる',
    titleDe: 'Kenjougo (Bescheidenheitssprache für sich)',
    summaryDe: 'Senkt die eigene Handlung höflich ab, um dem Gegenüber Respekt zu erweisen.',
    formation: 'お + Verb-Stamm + します · Sonderformen: いたす, まいる, 申[もう]す',
    tipDe: 'Kenjougo nutzt man für sich selbst und die eigene Gruppe (Familie/Firma).',
    examples: [
      { jp: 'お荷物[にもつ]をお持[も]ちします。', de: 'Ich trage Ihr Gepäck.' },
      { jp: '明日[あした]そちらへまいります。', de: 'Morgen komme ich zu Ihnen.' },
    ],
  },
];

export const N4_EXERCISES_EXTRA: Exercise[] = [
  // n4-to-iu
  {
    id: 'ex-n4-toiu-1', grammarId: 'n4-to-iu', type: 'cloze',
    promptDe: '„Er sagte, er kommt morgen.“', sentenceBefore: '明日[あした]来[く]る', sentenceAfter: '言[い]いました。',
    cue: 'Zitatpartikel', acceptedAnswers: ['と'], acceptedKana: ['と'],
    displayAnswer: 'と', hint: 'Grundform + と + 言[い]いました.', explanationDe: 'と markiert die indirekte Rede.',
  },
  {
    id: 'ex-n4-toiu-2', grammarId: 'n4-to-iu', type: 'translate',
    promptDe: 'Schreibe: „Der Lehrer sagte, es ist schwierig.“', vocabHints: [{ jp: '先生 (せんせい)', de: 'Lehrer' }, { jp: '難しい (むずかしい)', de: 'schwierig' }],
    acceptedAnswers: ['先生は難しいと言いました'], acceptedKana: ['せんせいはむずかしいといいました'],
    displayAnswer: '先生[せんせい]は難[むずか]しいと言[い]いました。', hint: 'い-Adj bleibt unverändert vor と.', explanationDe: 'Indirekte Rede mit 言[い]いました.',
  },
  {
    id: 'ex-n4-toiu-3', grammarId: 'n4-to-iu', type: 'puzzle',
    promptDe: 'Baue: „Sie sagte, es ist einfach.“', tokens: ['彼女[かのじょ]は', '簡単[かんたん]だ', 'と言[い]いました。'], distractor: 'です',
    hint: 'な-Adj + だ + と.', explanationDe: '簡単[かんたん]だと言[い]いました.',
  },
  {
    id: 'ex-n4-toiu-4', grammarId: 'n4-to-iu', type: 'fix',
    promptDe: 'Korrigiere die Form vor と.', segments: ['彼[かれ]は', '学生[がくせい]です', 'と言[い]いました。'], errorIndex: 1,
    acceptedFixes: ['学生だ'], acceptedFixesKana: ['がくせいだ'],
    displayFix: '学生だ', correctedFullSentence: '彼[かれ]は学生[がくせい]だと言[い]いました。',
    hint: 'Grundform だ statt です.', explanationDe: 'In indirekter Rede steht bei Nomen だ.',
  },

  // n4-to-conditional
  {
    id: 'ex-n4-tocond-1', grammarId: 'n4-to-conditional', type: 'cloze',
    promptDe: '„Wenn man diesen Knopf drückt, kommt Wasser.“', sentenceBefore: 'このボタンを押[お]す', sentenceAfter: '、水[みず]が出[で]ます。',
    cue: 'immer wenn (Folge)', acceptedAnswers: ['と'], acceptedKana: ['と'],
    displayAnswer: 'と', hint: 'Grundform + と.', explanationDe: 'Natürliche oder technische Folge.',
  },
  {
    id: 'ex-n4-tocond-2', grammarId: 'n4-to-conditional', type: 'puzzle',
    promptDe: 'Baue: „Wenn es Frühling wird, wird es warm.“', tokens: ['春[はる]になると、', '暖[あたた]かく', 'なります。'], distractor: 'たら',
    hint: 'なると für feste Jahreszeitenregeln.', explanationDe: 'Automatische Folge in der Natur.',
  },
  {
    id: 'ex-n4-tocond-3', grammarId: 'n4-to-conditional', type: 'translate',
    promptDe: 'Schreibe: „Wenn man links abbiegt, ist dort der Bahnhof.“', vocabHints: [{ jp: '左 (ひだり)', de: 'links' }, { jp: '曲がる (まがる)', de: 'abbiegen' }],
    acceptedAnswers: ['左に曲がると駅があります', '左へ曲がると駅があります'], acceptedKana: ['ひだりにまがるとえきがあります', 'ひだりへまがるとえきがあります'],
    displayAnswer: '左[ひだり]に曲[ま]がると、駅[えき]があります。', hint: '曲[ま]がる + と.', explanationDe: 'Typische Wegbeschreibung mit と.',
  },
  {
    id: 'ex-n4-tocond-4', grammarId: 'n4-to-conditional', type: 'fix',
    promptDe: 'Korrigiere die Verbform vor と.', segments: ['ここを', '押[お]して', 'と、音[おと]が出[で]ます。'], errorIndex: 1,
    acceptedFixes: ['押す'], acceptedFixesKana: ['おす'],
    displayFix: '押す', correctedFullSentence: 'ここを押[お]すと、音[おと]が出[で]ます。',
    hint: 'Immer Grundform vor と.', explanationDe: '押[お]すと = wenn man drückt.',
  },

  // n4-nagara
  {
    id: 'ex-n4-nagara-1', grammarId: 'n4-nagara', type: 'cloze',
    promptDe: '„Ich lerne, während ich Musik höre.“', sentenceBefore: '音楽[おんがく]を聞[き]き', sentenceAfter: '勉強[べんきょう]します。',
    cue: 'während / gleichzeitig', acceptedAnswers: ['ながら'], acceptedKana: ['ながら'],
    displayAnswer: 'ながら', hint: 'ます-Stamm + ながら.', explanationDe: '聞[き]きながら = während man hört.',
  },
  {
    id: 'ex-n4-nagara-2', grammarId: 'n4-nagara', type: 'translate',
    promptDe: 'Schreibe: „Ich lese Zeitung, während ich Kaffee trinke.“', vocabHints: [{ jp: 'コーヒー', de: 'Kaffee' }, { jp: '新聞 (しんぶん)', de: 'Zeitung' }],
    acceptedAnswers: ['コーヒーを飲みながら新聞を読みます'], acceptedKana: ['こーひーをのみながらしんぶんをよみます'],
    displayAnswer: 'コーヒーを飲[の]みながら新聞[しんぶん]を読[よ]みます。', hint: '飲[の]みながら.', explanationDe: 'Haupthandlung steht hinten.',
  },
  {
    id: 'ex-n4-nagara-3', grammarId: 'n4-nagara', type: 'puzzle',
    promptDe: 'Baue: „Ich spreche beim Gehen.“', tokens: ['歩[ある]き', 'ながら', '話[はな]します。'], distractor: 'って',
    hint: 'Stamm von 歩[ある]く + ながら.', explanationDe: '歩[ある]きながら話[はな]します.',
  },
  {
    id: 'ex-n4-nagara-4', grammarId: 'n4-nagara', type: 'fix',
    promptDe: 'Korrigiere die Verbform.', segments: ['テレビを', '見[み]る', 'ながら食[た]べます。'], errorIndex: 1,
    acceptedFixes: ['見'], acceptedFixesKana: ['み'],
    displayFix: '見', correctedFullSentence: 'テレビを見[み]ながら食[た]べます。',
    hint: 'ます-Stamm von 見[み]る.', explanationDe: '見[み]ながら = während man schaut.',
  },

  // n4-yasui-nikui
  {
    id: 'ex-n4-yn-1', grammarId: 'n4-yasui-nikui', type: 'cloze',
    promptDe: '„Dieses Kanji ist leicht zu schreiben.“', sentenceBefore: 'この漢字[かんじ]は書[か]き', sentenceAfter: 'です。',
    cue: 'leicht zu …', acceptedAnswers: ['やすい'], acceptedKana: ['やすい'],
    displayAnswer: 'やすい', hint: 'Stamm + やすい.', explanationDe: '書[か]きやすい = leicht zu schreiben.',
  },
  {
    id: 'ex-n4-yn-2', grammarId: 'n4-yasui-nikui', type: 'cloze',
    promptDe: '„Mit diesen Schuhen läuft es sich schwer.“', sentenceBefore: 'この靴[くつ]は歩[ある]き', sentenceAfter: 'です。',
    cue: 'schwer zu …', acceptedAnswers: ['にくい'], acceptedKana: ['にくい'],
    displayAnswer: 'にくい', hint: 'Stamm + にくい.', explanationDe: '歩[ある]きにくい = schwer zu gehen.',
  },
  {
    id: 'ex-n4-yn-3', grammarId: 'n4-yasui-nikui', type: 'puzzle',
    promptDe: 'Baue: „Dieser Stift ist gut/leicht zu benutzen.“', tokens: ['このペンは', '使[つか]い', 'やすいです。'], distractor: 'た',
    hint: '使[つか]う → 使[つか]いやすい.', explanationDe: '使[つか]いやすい = benutzerfreundlich.',
  },
  {
    id: 'ex-n4-yn-4', grammarId: 'n4-yasui-nikui', type: 'translate',
    promptDe: 'Schreibe: „Japanisch ist leicht zu lesen.“', vocabHints: [{ jp: '日本語 (にほんご)', de: 'Japanisch' }, { jp: '読む (よむ)', de: 'lesen' }],
    acceptedAnswers: ['日本語は読みやすいです'], acceptedKana: ['にほんごはよみやすいです'],
    displayAnswer: '日本語[にほんご]は読[よ]みやすいです。', hint: '読[よ]み + やすい.', explanationDe: 'Stamm von 読[よ]む + やすいです.',
  },

  // n4-sugiru
  {
    id: 'ex-n4-sugiru-1', grammarId: 'n4-sugiru', type: 'cloze',
    promptDe: '„Gestern habe ich zu viel gegessen.“', sentenceBefore: '昨日[きのう]は食[た]べ', sentenceAfter: 'ました。',
    cue: 'zu viel (Vergangenheit)', acceptedAnswers: ['すぎ'], acceptedKana: ['すぎ'],
    displayAnswer: 'すぎ', hint: 'Stamm + すぎました.', explanationDe: '食[た]べすぎました = habe zu viel gegessen.',
  },
  {
    id: 'ex-n4-sugiru-2', grammarId: 'n4-sugiru', type: 'translate',
    promptDe: 'Schreibe: „Es ist zu teuer.“', vocabHints: [{ jp: '高い (たかい)', de: 'teuer' }],
    acceptedAnswers: ['高すぎます', '高すぎる'], acceptedKana: ['たかすぎます', 'たかすぎる'],
    displayAnswer: '高[たか]すぎます。', hint: 'い streichen + すぎます.', explanationDe: '高[たか]い → 高[たか]すぎます.',
  },
  {
    id: 'ex-n4-sugiru-3', grammarId: 'n4-sugiru', type: 'puzzle',
    promptDe: 'Baue: „Es ist zu kalt.“', tokens: ['寒[さむ]', 'すぎ', 'ます。'], distractor: 'い',
    hint: '寒[さむ] + すぎます.', explanationDe: 'Das い fällt vor すぎる weg.',
  },
  {
    id: 'ex-n4-sugiru-4', grammarId: 'n4-sugiru', type: 'fix',
    promptDe: 'Korrigiere das Adjektiv vor すぎます.', segments: ['この問題[もんだい]は', '難[むずか]しい', 'すぎます。'], errorIndex: 1,
    acceptedFixes: ['難し'], acceptedFixesKana: ['むずかし'],
    displayFix: '難し', correctedFullSentence: 'この問題[もんだい]は難[むずか]しすぎます。',
    hint: 'Bei い-Adjektiven das い entfernen.', explanationDe: '難[むずか]しい → 難[むずか]しすぎます.',
  },

  // n4-koto-ni-suru
  {
    id: 'ex-n4-knis-1', grammarId: 'n4-koto-ni-suru', type: 'cloze',
    promptDe: '„Ich habe beschlossen, jeden Tag zu lernen.“', sentenceBefore: '毎日[まいにち]勉強[べんきょう]する', sentenceAfter: '。',
    cue: 'sich entscheiden (Vergangenheit)', acceptedAnswers: ['ことにしました'], acceptedKana: ['ことにしました'],
    displayAnswer: 'ことにしました', hint: 'Grundform + ことにしました.', explanationDe: 'Eigene Entscheidung.',
  },
  {
    id: 'ex-n4-knis-2', grammarId: 'n4-koto-ni-suru', type: 'translate',
    promptDe: 'Schreibe: „Ich habe beschlossen, Kaffee zu trinken.“', vocabHints: [{ jp: 'コーヒー', de: 'Kaffee' }, { jp: '飲む (のむ)', de: 'trinken' }],
    acceptedAnswers: ['コーヒーを飲むことにしました'], acceptedKana: ['こーひーをのむことにしました'],
    displayAnswer: 'コーヒーを飲[の]むことにしました。', hint: '飲[の]む + ことにしました.', explanationDe: 'Bewusste eigene Wahl.',
  },
  {
    id: 'ex-n4-knis-3', grammarId: 'n4-koto-ni-suru', type: 'puzzle',
    promptDe: 'Baue: „Ich habe beschlossen, nicht zu gehen.“', tokens: ['行[い]かない', 'ことに', 'しました。'], distractor: 'なりました',
    hint: 'ない-Form + ことにしました.', explanationDe: 'Negative Entscheidung.',
  },
  {
    id: 'ex-n4-knis-4', grammarId: 'n4-koto-ni-suru', type: 'fix',
    promptDe: 'Korrigiere die Form vor ことに.', segments: ['明日[あした]から', '走[はし]った', 'ことにしました。'], errorIndex: 1,
    acceptedFixes: ['走る'], acceptedFixesKana: ['はしる'],
    displayFix: '走る', correctedFullSentence: '明日[あした]から走[はし]ることにしました。',
    hint: 'Grundform vor ことにする.', explanationDe: '走[はし]ることにしました.',
  },

  // n4-koto-ni-naru
  {
    id: 'ex-n4-knin-1', grammarId: 'n4-koto-ni-naru', type: 'cloze',
    promptDe: '„Es wurde entschieden, dass ich nach Japan gehe.“', sentenceBefore: '日本[にほん]へ行[い]く', sentenceAfter: '。',
    cue: 'es wurde entschieden', acceptedAnswers: ['ことになりました'], acceptedKana: ['ことになりました'],
    displayAnswer: 'ことになりました', hint: 'Grundform + ことになりました.', explanationDe: 'Entscheidung von außen/durch Umstände.',
  },
  {
    id: 'ex-n4-knin-2', grammarId: 'n4-koto-ni-naru', type: 'puzzle',
    promptDe: 'Baue: „Es wurde entschieden, dass ich in Tokio arbeite.“', tokens: ['東京[とうきょう]で', '働[はたら]く', 'ことになりました。'], distractor: 'しました',
    hint: 'ことになりました für äußere Entscheidungen.', explanationDe: '働[はたら]くことになりました.',
  },
  {
    id: 'ex-n4-knin-3', grammarId: 'n4-koto-ni-naru', type: 'translate',
    promptDe: 'Schreibe: „Es hat sich ergeben, dass ich morgen frei habe.“', vocabHints: [{ jp: '明日 (あした)', de: 'morgen' }, { jp: '休む (やすむ)', de: 'frei haben/ruhen' }],
    acceptedAnswers: ['明日休むことになりました', '明日は休むことになりました'], acceptedKana: ['あしたやすむことになりました', 'あしたはやすむことになりました'],
    displayAnswer: '明日[あした]休[やす]むことになりました。', hint: '休[やす]む + ことになりました.', explanationDe: 'Festlegung durch Firma/Umstände.',
  },
  {
    id: 'ex-n4-knin-4', grammarId: 'n4-koto-ni-naru', type: 'dialogue',
    contextDe: 'Dein Chef hat dich nach Osaka versetzt.', speakerA: { name: 'Freund', jp: '来月[らいげつ]から大阪[おおさか]ですね。', de: 'Ab nächsten Monat Osaka, oder?' },
    replyGoalDe: 'Antworte: „Ja, es wurde entschieden, dass ich gehe.“', vocabHints: [{ jp: '行く (いく)', de: 'gehen' }],
    acceptedAnswers: ['はい行くことになりました', '行くことになりました'], acceptedKana: ['はいいくことになりました', 'いくことになりました'],
    displayAnswer: 'はい、行[い]くことになりました。', hint: '行[い]くことになりました.', explanationDe: 'Drückt eine Firmenentscheidung natürlich aus.',
  },

  // n4-hazu
  {
    id: 'ex-n4-hazu-1', grammarId: 'n4-hazu', type: 'cloze',
    promptDe: '„Er müsste schon angekommen sein.“', sentenceBefore: 'もう着[つ]いた', sentenceAfter: '。',
    cue: 'müsste eigentlich', acceptedAnswers: ['はずです', 'はずだ'], acceptedKana: ['はずです', 'はずだ'],
    displayAnswer: 'はずです', hint: 'Begründete Erwartung.', explanationDe: 'た-Form + はずです.',
  },
  {
    id: 'ex-n4-hazu-2', grammarId: 'n4-hazu', type: 'translate',
    promptDe: 'Schreibe: „Es müsste günstig sein.“', vocabHints: [{ jp: '安い (やすい)', de: 'günstig' }],
    acceptedAnswers: ['安いはずです', '安いはずだ'], acceptedKana: ['やすいはずです', 'やすいはずだ'],
    displayAnswer: '安[やす]いはずです。', hint: 'い-Adj + はずです.', explanationDe: 'Logische Annahme.',
  },
  {
    id: 'ex-n4-hazu-3', grammarId: 'n4-hazu', type: 'puzzle',
    promptDe: 'Baue: „Heute müsste die Bank geschlossen sein.“', tokens: ['今日[きょう]は', '銀行[ぎんこう]は', '休[やす]みのはずです。'], distractor: 'だ',
    hint: 'Nomen + のはず.', explanationDe: '休[やす]みのはずです.',
  },
  {
    id: 'ex-n4-hazu-4', grammarId: 'n4-hazu', type: 'fix',
    promptDe: 'Korrigiere die Verbindung vor はず.', segments: ['明日[あした]は', '暇[ひま]だ', 'はずです。'], errorIndex: 1,
    acceptedFixes: ['暇な'], acceptedFixesKana: ['ひまな'],
    displayFix: '暇な', correctedFullSentence: '明日[あした]は暇[ひま]なはずです。',
    hint: 'な-Adj + な + はずです.', explanationDe: 'Vor はず steht bei な-Adjektiven immer な.',
  },

  // n4-kamoshirenai
  {
    id: 'ex-n4-kamo-1', grammarId: 'n4-kamoshirenai', type: 'cloze',
    promptDe: '„Morgen regnet es vielleicht.“', sentenceBefore: '明日[あした]は雨[あめ]', sentenceAfter: '。',
    cue: 'vielleicht (höflich)', acceptedAnswers: ['かもしれません', 'かもしれない'], acceptedKana: ['かもしれません', 'かもしれない'],
    displayAnswer: 'かもしれません', hint: 'Ohne だ nach Nomen.', explanationDe: '雨[あめ]かもしれません = vielleicht Regen.',
  },
  {
    id: 'ex-n4-kamo-2', grammarId: 'n4-kamoshirenai', type: 'translate',
    promptDe: 'Schreibe: „Ich komme vielleicht zu spät.“', vocabHints: [{ jp: '遅れる (おくれる)', de: 'zu spät kommen' }],
    acceptedAnswers: ['遅れるかもしれません', '遅れるかもしれない'], acceptedKana: ['おくれるかもしれません', 'おくれるかもしれない'],
    displayAnswer: '遅[おく]れるかもしれません。', hint: 'Grundform + かもしれません.', explanationDe: 'Drückt Unsicherheit aus.',
  },
  {
    id: 'ex-n4-kamo-3', grammarId: 'n4-kamoshirenai', type: 'puzzle',
    promptDe: 'Baue: „Es ist vielleicht lecker.“', tokens: ['おいしい', 'かも', 'しれません。'], distractor: 'だ',
    hint: 'い-Adj + かもしれません.', explanationDe: 'おいしいかもしれません.',
  },
  {
    id: 'ex-n4-kamo-4', grammarId: 'n4-kamoshirenai', type: 'fix',
    promptDe: 'Entferne das falsche だ.', segments: ['彼[かれ]は', '病気[びょうき]だ', 'かもしれません。'], errorIndex: 1,
    acceptedFixes: ['病気'], acceptedFixesKana: ['びょうき'],
    displayFix: '病気', correctedFullSentence: '彼[かれ]は病気[びょうき]かもしれません。',
    hint: 'Kein だ vor かもしれません.', explanationDe: '病気[びょうき]かもしれません.',
  },

  // n4-sou-hearsay
  {
    id: 'ex-n4-souh-1', grammarId: 'n4-sou-hearsay', type: 'cloze',
    promptDe: '„Man sagt, dieser Laden ist günstig.“', sentenceBefore: 'あの店[みせ]は安[やす]い', sentenceAfter: '。',
    cue: 'man sagt / soll sein', acceptedAnswers: ['そうです', 'そうだ'], acceptedKana: ['そうです', 'そうだ'],
    displayAnswer: 'そうです', hint: 'Komplette Grundform + そうです.', explanationDe: 'Hörensagen mit そうです.',
  },
  {
    id: 'ex-n4-souh-2', grammarId: 'n4-sou-hearsay', type: 'translate',
    promptDe: 'Schreibe: „Es soll morgen regnen.“', vocabHints: [{ jp: '明日 (あした)', de: 'morgen' }, { jp: '雨 (あめ)', de: 'Regen' }],
    acceptedAnswers: ['明日は雨だそうです'], acceptedKana: ['あしたはあめだそうです'],
    displayAnswer: '明日[あした]は雨[あめ]だそうです。', hint: 'Nomen + だそうです.', explanationDe: 'Hörensagen braucht だ bei Nomen.',
  },
  {
    id: 'ex-n4-souh-3', grammarId: 'n4-sou-hearsay', type: 'puzzle',
    promptDe: 'Baue: „Man sagt, er geht nach Japan.“', tokens: ['彼[かれ]は', '日本[にほん]へ行[い]く', 'そうです。'], distractor: '行[い]き',
    hint: 'Grundform für Hörensagen.', explanationDe: '行[い]くそうです = soll hingehen.',
  },
  {
    id: 'ex-n4-souh-4', grammarId: 'n4-sou-hearsay', type: 'fix',
    promptDe: 'Korrigiere die Hörensagen-Form.', segments: ['明日[あした]は', '雨[あめ]', 'そうです。'], errorIndex: 1,
    acceptedFixes: ['雨だ'], acceptedFixesKana: ['あめだ'],
    displayFix: '雨だ', correctedFullSentence: '明日[あした]は雨[あめ]だそうです。',
    hint: 'だ vor そうです einfügen.', explanationDe: '雨[あめ]だそうです = man sagt, es regnet.',
  },

  // n4-mitai
  {
    id: 'ex-n4-mitai-1', grammarId: 'n4-mitai', type: 'cloze',
    promptDe: '„Er scheint Student zu sein.“', sentenceBefore: '彼[かれ]は学生[がくせい]', sentenceAfter: '。',
    cue: 'scheint zu sein (Alltag)', acceptedAnswers: ['みたいです', 'みたいだ'], acceptedKana: ['みたいです', 'みたいだ'],
    displayAnswer: 'みたいです', hint: 'Nomen ohne だ + みたいです.', explanationDe: 'Alltagsform von ようです.',
  },
  {
    id: 'ex-n4-mitai-2', grammarId: 'n4-mitai', type: 'translate',
    promptDe: 'Schreibe: „Es sieht so aus, als ob es regnet.“', vocabHints: [{ jp: '雨 (あめ)', de: 'Regen' }, { jp: '降る (ふる)', de: 'fallen/regnen' }],
    acceptedAnswers: ['雨が降っているみたいです', '雨みたいです'], acceptedKana: ['あめがふっているみたいです', 'あめみたいです'],
    displayAnswer: '雨[あめ]が降[ふ]っているみたいです。', hint: '降[ふ]っている + みたいです.', explanationDe: 'Visuelle Vermutung im Alltag.',
  },
  {
    id: 'ex-n4-mitai-3', grammarId: 'n4-mitai', type: 'puzzle',
    promptDe: 'Baue: „Sie scheint müde zu sein.“', tokens: ['彼女[かのじょ]は', '疲[つか]れた', 'みたいです。'], distractor: 'だ',
    hint: 'た-Form + みたいです.', explanationDe: '疲[つか]れたみたいです.',
  },
  {
    id: 'ex-n4-mitai-4', grammarId: 'n4-mitai', type: 'fix',
    promptDe: 'Entferne das unnötige の.', segments: ['彼[かれ]は', '日本人[にほんじん]の', 'みたいです。'], errorIndex: 1,
    acceptedFixes: ['日本人'], acceptedFixesKana: ['にほんじん'],
    displayFix: '日本人', correctedFullSentence: '彼[かれ]は日本人[にほんじん]みたいです。',
    hint: 'Direkt an das Nomen anhängen.', explanationDe: '日本人[にほんじん]みたいです = er scheint Japaner zu sein.',
  },

  // n4-temo
  {
    id: 'ex-n4-temo-1', grammarId: 'n4-temo', type: 'cloze',
    promptDe: '„Selbst wenn es regnet, gehe ich hin.“', sentenceBefore: '雨[あめ]が降[ふ]っ', sentenceAfter: '、行[い]きます。',
    cue: 'selbst wenn', acceptedAnswers: ['ても'], acceptedKana: ['ても'],
    displayAnswer: 'ても', hint: 'て-Form + も.', explanationDe: '降[ふ]っても = auch wenn es regnet.',
  },
  {
    id: 'ex-n4-temo-2', grammarId: 'n4-temo', type: 'translate',
    promptDe: 'Schreibe: „Selbst wenn es teuer ist, kaufe ich es.“', vocabHints: [{ jp: '高い (たかい)', de: 'teuer' }, { jp: '買う (かう)', de: 'kaufen' }],
    acceptedAnswers: ['高くても買います'], acceptedKana: ['たかくてもかいます'],
    displayAnswer: '高[たか]くても買[か]います。', hint: 'い-Adj → くても.', explanationDe: '高[たか]い → 高[たか]くても.',
  },
  {
    id: 'ex-n4-temo-3', grammarId: 'n4-temo', type: 'puzzle',
    promptDe: 'Baue: „Auch wenn ich müde bin, lerne ich.“', tokens: ['疲[つか]れ', 'ても、', '勉強[べんきょう]します。'], distractor: 'たら',
    hint: 'ても für „auch wenn“.', explanationDe: '疲[つか]れても = selbst wenn müde.',
  },
  {
    id: 'ex-n4-temo-4', grammarId: 'n4-temo', type: 'fix',
    promptDe: 'Korrigiere die Adjektivform.', segments: ['安[やす]い', 'ても', '買[か]いません。'], errorIndex: 0,
    acceptedFixes: ['安く'], acceptedFixesKana: ['やすく'],
    displayFix: '安く', correctedFullSentence: '安[やす]くても買[か]いません。',
    hint: 'Bei い-Adjektiven: い → くても.', explanationDe: '安[やす]くても = auch wenn es günstig ist.',
  },

  // n4-tame-ni
  {
    id: 'ex-n4-tame-1', grammarId: 'n4-tame-ni', type: 'cloze',
    promptDe: '„Ich spare, um nach Japan zu reisen.“', sentenceBefore: '日本[にほん]へ行[い]く', sentenceAfter: '、貯金[ちょきん]しています。',
    cue: 'um zu (Zweck)', acceptedAnswers: ['ために', 'ため'], acceptedKana: ['ために', 'ため'],
    displayAnswer: 'ために', hint: 'Grundform + ために.', explanationDe: 'Bewusster Zweck.',
  },
  {
    id: 'ex-n4-tame-2', grammarId: 'n4-tame-ni', type: 'translate',
    promptDe: 'Schreibe: „Für meine Gesundheit gehe ich jeden Tag spazieren.“', vocabHints: [{ jp: '健康 (けんこう)', de: 'Gesundheit' }, { jp: '歩く (あるく)', de: 'spazieren/gehen' }],
    acceptedAnswers: ['健康のために毎日歩きます'], acceptedKana: ['けんこうのためにまいにちあるきます'],
    displayAnswer: '健康[けんこう]のために毎日[まいにち]歩[ある]きます。', hint: 'Nomen + のために.', explanationDe: 'の verbindet das Nomen mit ために.',
  },
  {
    id: 'ex-n4-tame-3', grammarId: 'n4-tame-ni', type: 'puzzle',
    promptDe: 'Baue: „Ich arbeite, um ein Auto zu kaufen.“', tokens: ['車[くるま]を買[か]う', 'ために', '働[はたら]きます。'], distractor: 'ので',
    hint: 'Zweck mit ために.', explanationDe: '買[か]うために働[はたら]きます.',
  },
  {
    id: 'ex-n4-tame-4', grammarId: 'n4-tame-ni', type: 'fix',
    promptDe: 'Korrigiere die Verbindung nach dem Nomen.', segments: ['家族[かぞく]', 'に', 'ために働[はたら]きます。'], errorIndex: 1,
    acceptedFixes: ['の'], acceptedFixesKana: ['の'],
    displayFix: 'の', correctedFullSentence: '家族[かぞく]のために働[はたら]きます。',
    hint: 'Nomen + の + ために.', explanationDe: '家族[かぞく]のために = für die Familie.',
  },

  // n4-you-ni-purpose
  {
    id: 'ex-n4-youp-1', grammarId: 'n4-you-ni-purpose', type: 'cloze',
    promptDe: '„Ich mache Notizen, damit ich es nicht vergesse.“', sentenceBefore: '忘[わす]れない', sentenceAfter: '、メモします。',
    cue: 'damit (nicht)', acceptedAnswers: ['ように'], acceptedKana: ['ように'],
    displayAnswer: 'ように', hint: 'ない-Form + ように.', explanationDe: 'Bei Verneinungen nutzt man ように.',
  },
  {
    id: 'ex-n4-youp-2', grammarId: 'n4-you-ni-purpose', type: 'translate',
    promptDe: 'Schreibe: „Ich lerne, damit ich Japanisch sprechen kann.“', vocabHints: [{ jp: '日本語 (にほんご)', de: 'Japanisch' }, { jp: '話せる (はなせる)', de: 'sprechen können' }],
    acceptedAnswers: ['日本語が話せるように勉強します'], acceptedKana: ['にほんごがはなせるようにべんきょうします'],
    displayAnswer: '日本語[にほんご]が話[はな]せるように勉強[べんきょう]します。', hint: 'Potential + ように.', explanationDe: 'Potentialform verlangt ように statt ために.',
  },
  {
    id: 'ex-n4-youp-3', grammarId: 'n4-you-ni-purpose', type: 'puzzle',
    promptDe: 'Baue: „Ich beeile mich, damit ich nicht zu spät komme.“', tokens: ['遅[おく]れない', 'ように、', '急[いそ]ぎます。'], distractor: 'ために',
    hint: '遅[おく]れない ist eine Verneinung.', explanationDe: '遅[おく]れないように = damit ich nicht zu spät bin.',
  },
  {
    id: 'ex-n4-youp-4', grammarId: 'n4-you-ni-purpose', type: 'fix',
    promptDe: 'Korrigiere ために zu ように.', segments: ['忘[わす]れない', 'ために', 'メモします。'], errorIndex: 1,
    acceptedFixes: ['ように'], acceptedFixesKana: ['ように'],
    displayFix: 'ように', correctedFullSentence: '忘[わす]れないようにメモします。',
    hint: 'Unfreiwilliges/Verneintes braucht ように.', explanationDe: '忘[わす]れないように.',
  },

  // n4-ba-hodo
  {
    id: 'ex-n4-bh-1', grammarId: 'n4-ba-hodo', type: 'cloze',
    promptDe: '„Je günstiger, desto besser.“', sentenceBefore: '安[やす]ければ安[やす]い', sentenceAfter: 'いいです。',
    cue: 'desto', acceptedAnswers: ['ほど'], acceptedKana: ['ほど'],
    displayAnswer: 'ほど', hint: '〜ば〜ほど.', explanationDe: '安[やす]ければ安[やす]いほどいいです.',
  },
  {
    id: 'ex-n4-bh-2', grammarId: 'n4-ba-hodo', type: 'puzzle',
    promptDe: 'Baue: „Je mehr ich lerne, desto interessanter wird es.“', tokens: ['勉強[べんきょう]すれば', 'するほど', '面白[おもしろ]いです。'], distractor: 'のに',
    hint: '〜すればするほど.', explanationDe: 'Klassische Steigerungsform.',
  },
  {
    id: 'ex-n4-bh-3', grammarId: 'n4-ba-hodo', type: 'translate',
    promptDe: 'Schreibe: „Je früher, desto besser.“', vocabHints: [{ jp: '早い (はやい)', de: 'früh' }],
    acceptedAnswers: ['早ければ早いほどいいです', '速ければ速いほどいいです'], acceptedKana: ['はやければはやいほどいいです'],
    displayAnswer: '早[はや]ければ早[はや]いほどいいです。', hint: '早[はや]ければ早[はや]いほど.', explanationDe: 'Sehr nützliche Alltagsfloskel.',
  },
  {
    id: 'ex-n4-bh-4', grammarId: 'n4-ba-hodo', type: 'fix',
    promptDe: 'Korrigiere die erste Form.', segments: ['読[よ]む', '読[よ]むほど', '分[わ]かります。'], errorIndex: 0,
    acceptedFixes: ['読めば'], acceptedFixesKana: ['よめば'],
    displayFix: '読めば', correctedFullSentence: '読[よ]めば読[よ]むほど分[わ]かります。',
    hint: 'Vorne steht die ば-Form.', explanationDe: '読[よ]む → 読[よ]めば.',
  },

  // n4-te-aru
  {
    id: 'ex-n4-tearu-1', grammarId: 'n4-te-aru', type: 'cloze',
    promptDe: '„Das Fenster ist (absichtlich) geöffnet worden.“', sentenceBefore: '窓[まど]が開[あ]けて', sentenceAfter: '。',
    cue: 'resultierender Zustand', acceptedAnswers: ['あります', 'ある'], acceptedKana: ['あります', 'ある'],
    displayAnswer: 'あります', hint: 'て-Form + あります.', explanationDe: 'Absichtlich hergestellter Zustand.',
  },
  {
    id: 'ex-n4-tearu-2', grammarId: 'n4-te-aru', type: 'translate',
    promptDe: 'Schreibe: „Mein Name ist aufgeschrieben.“', vocabHints: [{ jp: '名前 (なまえ)', de: 'Name' }, { jp: '書く (かく)', de: 'schreiben' }],
    acceptedAnswers: ['名前が書いてあります'], acceptedKana: ['なまえがかいてあります'],
    displayAnswer: '名前[なまえ]が書[か]いてあります。', hint: 'が + 書[か]いてあります.', explanationDe: 'Das Ergebnis des Schreibens liegt vor.',
  },
  {
    id: 'ex-n4-tearu-3', grammarId: 'n4-te-aru', type: 'puzzle',
    promptDe: 'Baue: „Der Tisch ist vorbereitet.“', tokens: ['机[つくえ]が', '準備[じゅんび]して', 'あります。'], distractor: 'います',
    hint: 'Absichtlicher Zustand mit あります.', explanationDe: '準備[じゅんび]してあります.',
  },
  {
    id: 'ex-n4-tearu-4', grammarId: 'n4-te-aru', type: 'fix',
    promptDe: 'Korrigiere das Hilfsverb.', segments: ['チケットが', '買[か]って', 'います。'], errorIndex: 2,
    acceptedFixes: ['あります'], acceptedFixesKana: ['あります'],
    displayFix: 'あります', correctedFullSentence: 'チケットが買[か]ってあります。',
    hint: 'Bei transitiven Verben + Zustand: あります.', explanationDe: '買[か]ってあります = wurde schon gekauft und liegt bereit.',
  },

  // n4-tokoro
  {
    id: 'ex-n4-tokoro-1', grammarId: 'n4-tokoro', type: 'cloze',
    promptDe: '„Ich habe gerade eben gegessen.“', sentenceBefore: '今[いま]食[た]べた', sentenceAfter: 'です。',
    cue: 'gerade eben', acceptedAnswers: ['ところ'], acceptedKana: ['ところ'],
    displayAnswer: 'ところ', hint: 'た-Form + ところです.', explanationDe: '食[た]べたところです.',
  },
  {
    id: 'ex-n4-tokoro-2', grammarId: 'n4-tokoro', type: 'translate',
    promptDe: 'Schreibe: „Ich gehe gerade los.“', vocabHints: [{ jp: '出かける (でかける)', de: 'ausgehen/losgehen' }],
    acceptedAnswers: ['今出かけるところです', '出かけるところです'], acceptedKana: ['いまでかけるところです', 'でかけるところです'],
    displayAnswer: '今[いま]出[で]かけるところです。', hint: 'Grundform + ところです.', explanationDe: 'Kurz vor der Handlung.',
  },
  {
    id: 'ex-n4-tokoro-3', grammarId: 'n4-tokoro', type: 'puzzle',
    promptDe: 'Baue: „Ich lerne gerade.“', tokens: ['今[いま]', '勉強[べんきょう]している', 'ところです。'], distractor: 'ばかり',
    hint: 'ている + ところ = mitten dabei.', explanationDe: 'Gerade in diesem Moment am Lernen.',
  },
  {
    id: 'ex-n4-tokoro-4', grammarId: 'n4-tokoro', type: 'dialogue',
    contextDe: 'Ein Freund fragt, ob du schon zu Abend gegessen hast.', speakerA: { name: 'Freund', jp: 'もう晩[ばん]ごはん食[た]べた？', de: 'Schon Abendessen gegessen?' },
    replyGoalDe: 'Antworte: „Ja, ich habe gerade erst gegessen.“', vocabHints: [{ jp: '食べる (たべる)', de: 'essen' }],
    acceptedAnswers: ['うん食べたところです', '食べたところです', '今食べたところです'], acceptedKana: ['うんたべたところです', 'たべたところです', 'いまたべたところです'],
    displayAnswer: '今[いま]食[た]べたところです。', hint: 'た-Form + ところです.', explanationDe: 'Sehr natürliche Antwort.',
  },

  // n4-bakari
  {
    id: 'ex-n4-bakari-1', grammarId: 'n4-bakari', type: 'cloze',
    promptDe: '„Ich bin erst vorhin aufgestanden.“', sentenceBefore: 'さっき起[お]きた', sentenceAfter: 'です。',
    cue: 'gerade erst', acceptedAnswers: ['ばかり'], acceptedKana: ['ばかり'],
    displayAnswer: 'ばかり', hint: 'た-Form + ばかりです.', explanationDe: 'Subjektiv gerade erst geschehen.',
  },
  {
    id: 'ex-n4-bakari-2', grammarId: 'n4-bakari', type: 'translate',
    promptDe: 'Schreibe: „Ich bin gerade erst nach Japan gekommen.“', vocabHints: [{ jp: '日本 (にほん)', de: 'Japan' }, { jp: '来る (くる)', de: 'kommen' }],
    acceptedAnswers: ['日本に来たばかりです'], acceptedKana: ['にほんにきたばかりです'],
    displayAnswer: '日本[にほん]に来[き]たばかりです。', hint: '来[き]た + ばかりです.', explanationDe: 'Typisches N4-Beispiel.',
  },
  {
    id: 'ex-n4-bakari-3', grammarId: 'n4-bakari', type: 'puzzle',
    promptDe: 'Baue: „Ich habe es gerade erst gekauft.“', tokens: ['買[か]った', 'ばかり', 'です。'], distractor: 'ながら',
    hint: 'た-Form + ばかり.', explanationDe: '買[か]ったばかりです.',
  },
  {
    id: 'ex-n4-bakari-4', grammarId: 'n4-bakari', type: 'fix',
    promptDe: 'Korrigiere die Verbform vor ばかり.', segments: ['さっき', '帰[かえ]る', 'ばかりです。'], errorIndex: 1,
    acceptedFixes: ['帰った'], acceptedFixesKana: ['かえった'],
    displayFix: '帰った', correctedFullSentence: 'さっき帰[かえ]ったばかりです。',
    hint: 'Immer た-Form vor ばかり.', explanationDe: '帰[かえ]ったばかりです.',
  },

  // n4-ka-dou-ka
  {
    id: 'ex-n4-kdk-1', grammarId: 'n4-ka-dou-ka', type: 'cloze',
    promptDe: '„Ich weiß nicht, ob es morgen sonnig wird.“', sentenceBefore: '明日[あした]晴[は]れる', sentenceAfter: '分[わ]かりません。',
    cue: 'ob oder nicht', acceptedAnswers: ['かどうか'], acceptedKana: ['かどうか'],
    displayAnswer: 'かどうか', hint: 'Grundform + かどうか.', explanationDe: 'Eingebettete Ja/Nein-Frage.',
  },
  {
    id: 'ex-n4-kdk-2', grammarId: 'n4-ka-dou-ka', type: 'puzzle',
    promptDe: 'Baue: „Ich probiere, ob es lecker ist.“', tokens: ['おいしい', 'かどうか', '食[た]べてみます。'], distractor: 'だと',
    hint: 'Adj + かどうか.', explanationDe: 'おいしいかどうか.',
  },
  {
    id: 'ex-n4-kdk-3', grammarId: 'n4-ka-dou-ka', type: 'translate',
    promptDe: 'Schreibe: „Ich weiß nicht, ob er kommt.“', vocabHints: [{ jp: '彼 (かれ)', de: 'er' }, { jp: '来る (くる)', de: 'kommen' }],
    acceptedAnswers: ['彼が来るかどうか分かりません', '来るかどうか分かりません'], acceptedKana: ['かれがくるかどうかわかりません', 'くるかどうかわかりません'],
    displayAnswer: '彼[かれ]が来[く]るかどうか分[わ]かりません。', hint: '来[く]る + かどうか.', explanationDe: 'Perfekt für indirekte Fragen.',
  },
  {
    id: 'ex-n4-kdk-4', grammarId: 'n4-ka-dou-ka', type: 'fix',
    promptDe: 'Entferne das falsche だ.', segments: ['彼[かれ]が', '学生[がくせい]だ', 'かどうか分[わ]かりません。'], errorIndex: 1,
    acceptedFixes: ['学生'], acceptedFixesKana: ['がくせい'],
    displayFix: '学生', correctedFullSentence: '彼[かれ]が学生[がくせい]かどうか分[わ]かりません。',
    hint: 'Kein だ vor かどうか.', explanationDe: '学生[がくせい]かどうか.',
  },

  // n4-question-ka
  {
    id: 'ex-n4-qka-1', grammarId: 'n4-question-ka', type: 'cloze',
    promptDe: '„Ich weiß nicht, wer kommt.“', sentenceBefore: '誰[だれ]が来[く]る', sentenceAfter: '分[わ]かりません。',
    cue: 'Frage-Einbettung', acceptedAnswers: ['か'], acceptedKana: ['か'],
    displayAnswer: 'か', hint: 'Grundform + か.', explanationDe: '誰[だれ]が来[く]るか = wer kommt.',
  },
  {
    id: 'ex-n4-qka-2', grammarId: 'n4-question-ka', type: 'translate',
    promptDe: 'Schreibe: „Bitte sag mir, wo der Bahnhof ist.“', vocabHints: [{ jp: '駅 (えき)', de: 'Bahnhof' }, { jp: '教える (おしえる)', de: 'sagen/erklären' }],
    acceptedAnswers: ['駅がどこにあるか教えてください', '駅はどこか教えてください'], acceptedKana: ['えきがどこにあるかおしえてください', 'えきはどこかおしえてください'],
    displayAnswer: '駅[えき]がどこにあるか教[おし]えてください。', hint: 'W-Frage + か + 教[おし]えてください.', explanationDe: 'Häufige Alltagsfrage.',
  },
  {
    id: 'ex-n4-qka-3', grammarId: 'n4-question-ka', type: 'puzzle',
    promptDe: 'Baue: „Ich habe vergessen, was ich gekauft habe.“', tokens: ['何[なに]を', '買[か]ったか', '忘[わす]れました。'], distractor: 'かどうか',
    hint: 'W-Frage + か.', explanationDe: '何[なに]を買[か]ったか忘[わす]れました.',
  },
  {
    id: 'ex-n4-qka-4', grammarId: 'n4-question-ka', type: 'fix',
    promptDe: 'Korrigiere die Partikel.', segments: ['いつ', '始[はじ]まる', 'かどうか教[おし]えてください。'], errorIndex: 2,
    acceptedFixes: ['か教えてください'], acceptedFixesKana: ['かおしえてください'],
    displayFix: 'か教えてください', correctedFullSentence: 'いつ始[はじ]まるか教[おし]えてください。',
    hint: 'Bei W-Fragen reicht か (kein かどうか).', explanationDe: 'いつ始[はじ]まるか教[おし]えてください.',
  },

  // n4-causative-passive
  {
    id: 'ex-n4-cp-1', grammarId: 'n4-causative-passive', type: 'cloze',
    promptDe: '„Ich musste am Bahnhof eine Stunde warten.“', sentenceBefore: '駅[えき]で一時間[いちじかん]', sentenceAfter: '。',
    cue: '待[ま]つ → gezwungen werden zu warten (Verg.)', acceptedAnswers: ['待たされました', 'またされました'], acceptedKana: ['またされました'],
    displayAnswer: '待[ま]たされました', hint: 'Godan 待[ま]つ → 待[ま]たされる.', explanationDe: 'Kurze Kausativ-Passiv-Form.',
  },
  {
    id: 'ex-n4-cp-2', grammarId: 'n4-causative-passive', type: 'translate',
    promptDe: 'Schreibe: „Ich wurde gezwungen, Gemüse zu essen.“', vocabHints: [{ jp: '野菜 (やさい)', de: 'Gemüse' }, { jp: '食べる (たべる)', de: 'essen' }],
    acceptedAnswers: ['野菜を食べさせられました'], acceptedKana: ['やさいをたべさせられました'],
    displayAnswer: '野菜[やさい]を食[た]べさせられました。', hint: 'Ichidan: させられました.', explanationDe: '食[た]べる → 食[た]べさせられました.',
  },
  {
    id: 'ex-n4-cp-3', grammarId: 'n4-causative-passive', type: 'puzzle',
    promptDe: 'Baue: „Der Lehrer ließ mich Kanji schreiben.“', tokens: ['先生[せんせい]に', '漢字[かんじ]を', '書[か]かされました。'], distractor: '書[か]きました',
    hint: '書[か]く → 書[か]かされる.', explanationDe: '書[か]かされました = musste schreiben.',
  },
  {
    id: 'ex-n4-cp-4', grammarId: 'n4-causative-passive', type: 'fix',
    promptDe: 'Korrigiere das Kausativ-Passiv von 飲[の]む.', segments: ['先輩[せんぱい]に', 'お酒[さけ]を', '飲[の]みさせられました。'], errorIndex: 2,
    acceptedFixes: ['飲まされました', 'のまされました'], acceptedFixesKana: ['のまされました'],
    displayFix: '飲まされました', correctedFullSentence: '先輩[せんぱい]にお酒[さけ]を飲[の]まされました。',
    hint: '飲[の]む ist ein Godan-Verb (a-Reihe + される).', explanationDe: '飲[の]む → 飲[の]まされました.',
  },

  // n4-garu
  {
    id: 'ex-n4-garu-1', grammarId: 'n4-garu', type: 'cloze',
    promptDe: '„Mein Bruder möchte ein Spiel kaufen.“', sentenceBefore: '弟[おとうと]はゲームを買[か]い', sentenceAfter: '。',
    cue: 'たい für 3. Person', acceptedAnswers: ['たがっています', 'たがる'], acceptedKana: ['たがっています', 'たがる'],
    displayAnswer: 'たがっています', hint: 'たい → たがっています.', explanationDe: 'Wünsche Dritter beschreibt man mit たがる.',
  },
  {
    id: 'ex-n4-garu-2', grammarId: 'n4-garu', type: 'translate',
    promptDe: 'Schreibe: „Das Kind hat Angst vor dem Hund.“', vocabHints: [{ jp: '子供 (こども)', de: 'Kind' }, { jp: '怖い (こわい)', de: 'angsteinflößend' }],
    acceptedAnswers: ['子供が犬を怖がっています', '子供は犬を怖がっています'], acceptedKana: ['こどもがいぬをこわがっています', 'こどもはいぬをこわがっています'],
    displayAnswer: '子供[こども]が犬[いぬ]を怖[こわ]がっています。', hint: '怖[こわ]い → 怖[こわ]がっています.', explanationDe: 'Gefühle Dritter mit がっている.',
  },
  {
    id: 'ex-n4-garu-3', grammarId: 'n4-garu', type: 'puzzle',
    promptDe: 'Baue: „Er möchte nach Japan gehen.“', tokens: ['彼[かれ]は', '日本[にほん]へ行[い]き', 'たがっています。'], distractor: 'たいです',
    hint: '3. Person braucht たがっています.', explanationDe: '行[い]きたがっています.',
  },
  {
    id: 'ex-n4-garu-4', grammarId: 'n4-garu', type: 'fix',
    promptDe: 'Korrigiere die Form für die 3. Person.', segments: ['妹[いもうと]は', '日本[にほん]に', '行[い]きたいです。'], errorIndex: 2,
    acceptedFixes: ['行きたがっています'], acceptedFixesKana: ['いきたがっています'],
    displayFix: '行きたがっています', correctedFullSentence: '妹[いもうと]は日本[にほん]に行[い]きたがっています。',
    hint: 'Für andere Personen nutzt man たがっています.', explanationDe: 'Über den Wunsch der Schwester spricht man mit たがっています.',
  },

  // n4-te-itadakemasen-ka
  {
    id: 'ex-n4-itadake-1', grammarId: 'n4-te-itadakemasen-ka', type: 'cloze',
    promptDe: '„Könnten Sie das bitte noch einmal sagen?“', sentenceBefore: 'もう一度[いちど]言[い]って', sentenceAfter: '。',
    cue: 'sehr höfliche Bitte', acceptedAnswers: ['いただけませんか'], acceptedKana: ['いただけませんか'],
    displayAnswer: 'いただけませんか', hint: 'て-Form + いただけませんか.', explanationDe: 'Höflichste Standardbitte auf N4.',
  },
  {
    id: 'ex-n4-itadake-2', grammarId: 'n4-te-itadakemasen-ka', type: 'translate',
    promptDe: 'Schreibe: „Könnten Sie mir das bitte erklären?“', vocabHints: [{ jp: '教える (おしえる)', de: 'erklären' }],
    acceptedAnswers: ['教えていただけませんか'], acceptedKana: ['おしえていただけませんか'],
    displayAnswer: '教[おし]えていただけませんか。', hint: '教[おし]えて + いただけませんか.', explanationDe: 'Perfekt gegenüber Lehrern.',
  },
  {
    id: 'ex-n4-itadake-3', grammarId: 'n4-te-itadakemasen-ka', type: 'puzzle',
    promptDe: 'Baue: „Könnten Sie bitte kurz warten?“', tokens: ['少[すこ]し', '待[ま]って', 'いただけませんか。'], distractor: 'ください',
    hint: 'Sehr höflich mit いただけませんか.', explanationDe: '待[ま]っていただけませんか.',
  },
  {
    id: 'ex-n4-itadake-4', grammarId: 'n4-te-itadakemasen-ka', type: 'dialogue',
    contextDe: 'Du verstehst eine Erklärung im Rathaus nicht.', speakerA: { name: 'Beamter', jp: 'この書類[しょるい]を提出[ていしゅつ]してください。', de: 'Bitte reichen Sie dieses Dokument ein.' },
    replyGoalDe: 'Bitte sehr höflich: „Könnten Sie es langsamer sagen?“', vocabHints: [{ jp: 'ゆっくり', de: 'langsam' }, { jp: '言う (いう)', de: 'sagen' }],
    acceptedAnswers: ['ゆっくり言っていただけませんか', 'もう少しゆっくり言っていただけませんか'], acceptedKana: ['ゆっくりいっていただけませんか', 'もうすこしゆっくりいっていただけませんか'],
    displayAnswer: 'ゆっくり言[い]っていただけませんか。', hint: '言[い]って + いただけませんか.', explanationDe: 'Höflich und sofort verständlich.',
  },

  // n4-sonkeigo
  {
    id: 'ex-n4-sonkei-1', grammarId: 'n4-sonkeigo', type: 'cloze',
    promptDe: '„Der Lehrer ist bereits nach Hause gegangen.“ (Respektsprache)', sentenceBefore: '先生[せんせい]はもうお帰[かえ]りに', sentenceAfter: '。',
    cue: 'お〜になる (Vergangenheit)', acceptedAnswers: ['なりました'], acceptedKana: ['なりました'],
    displayAnswer: 'なりました', hint: 'お + Stamm + になりました.', explanationDe: 'Sonkeigo für den Lehrer.',
  },
  {
    id: 'ex-n4-sonkei-2', grammarId: 'n4-sonkeigo', type: 'cloze',
    promptDe: '„Ist der Firmenchef anwesend?“ (Respektsprache)', sentenceBefore: '社長[しゃちょう]は', sentenceAfter: 'か。',
    cue: 'いる im Sonkeigo', acceptedAnswers: ['いらっしゃいます'], acceptedKana: ['いらっしゃいます'],
    displayAnswer: 'いらっしゃいます', hint: 'Sonderform für いる/行[い]く/来[く]る.', explanationDe: 'いらっしゃいます drückt Respekt aus.',
  },
  {
    id: 'ex-n4-sonkei-3', grammarId: 'n4-sonkeigo', type: 'puzzle',
    promptDe: 'Baue: „Der Chef liest das Buch.“ (Respektsprache)', tokens: ['社長[しゃちょう]が', 'お読[よ]みに', 'なります。'], distractor: 'します',
    hint: 'Für andere nutzt man お〜になります.', explanationDe: 'お読[よ]みになります.',
  },
  {
    id: 'ex-n4-sonkei-4', grammarId: 'n4-sonkeigo', type: 'fix',
    promptDe: 'Korrigiere den Keigo-Fehler (du sprichst über den Lehrer).', segments: ['先生[せんせい]は', 'もう', 'お帰[かえ]りしました。'], errorIndex: 2,
    acceptedFixes: ['お帰りになりました'], acceptedFixesKana: ['おかえりになりました'],
    displayFix: 'お帰りになりました', correctedFullSentence: '先生[せんせい]はもうお帰[かえ]りになりました。',
    hint: 'お〜する ist nur für sich selbst!', explanationDe: 'Für den Lehrer immer お〜になる (Sonkeigo).',
  },

  // n4-kenjougo
  {
    id: 'ex-n4-kenjou-1', grammarId: 'n4-kenjougo', type: 'cloze',
    promptDe: '„Ich trage Ihr Gepäck.“ (Bescheidenheitssprache)', sentenceBefore: 'お荷物[にもつ]をお持[も]ち', sentenceAfter: '。',
    cue: 'お〜する (höflich)', acceptedAnswers: ['します'], acceptedKana: ['します'],
    displayAnswer: 'します', hint: 'お + Stamm + します.', explanationDe: 'Kenjougo für die eigene Handlung.',
  },
  {
    id: 'ex-n4-kenjou-2', grammarId: 'n4-kenjougo', type: 'cloze',
    promptDe: '„Morgen komme ich zu Ihnen.“ (Bescheidenheitssprache)', sentenceBefore: '明日[あした]そちらへ', sentenceAfter: '。',
    cue: '行[い]く/来[く]る im Kenjougo', acceptedAnswers: ['まいります', '参ります'], acceptedKana: ['まいります'],
    displayAnswer: 'まいります', hint: 'Bescheidene Form von 行[い]きます/来[き]ます.', explanationDe: 'まいります senkt die eigene Handlung ab.',
  },
  {
    id: 'ex-n4-kenjou-3', grammarId: 'n4-kenjougo', type: 'puzzle',
    promptDe: 'Baue: „Ich helfe Ihnen.“ (Bescheidenheitssprache)', tokens: ['私[わたし]が', 'お手伝[てつだ]い', 'します。'], distractor: 'になります',
    hint: 'Eigene Handlung → お〜します.', explanationDe: 'お手伝[てつだ]いします.',
  },
  {
    id: 'ex-n4-kenjou-4', grammarId: 'n4-kenjougo', type: 'fix',
    promptDe: 'Korrigiere den Keigo-Fehler (du sprichst über dich selbst).', segments: ['私[わたし]が', '明日[あした]', 'お送[おく]りになります。'], errorIndex: 2,
    acceptedFixes: ['お送りします'], acceptedFixesKana: ['おおくりします'],
    displayFix: 'お送りします', correctedFullSentence: '私[わたし]が明日[あした]お送[おく]りします。',
    hint: 'Für sich selbst nutzt man お〜します (Kenjougo).', explanationDe: 'お送[おく]りします ist die bescheidene Form.',
  },
];
