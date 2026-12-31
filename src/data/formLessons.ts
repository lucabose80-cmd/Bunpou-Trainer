import { JlptLevel } from '../types/grammar';
import { VerbForm } from '../utils/japaneseConjugator';

/** Conjugations that get their own lesson before the first task that needs them. */
export type FormId =
  | 'masu'
  | 'adj'
  | 'te'
  | 'nai'
  | 'ta'
  | 'potential'
  | 'volitional'
  | 'ba'
  | 'passive'
  | 'causative'
  | 'causativePassive';

export interface FormRule {
  labelDe: string;
  ruleDe: string;
  /** `[base, conjugated]`, both with ruby; the meaning only where two verbs look the same in kana. */
  examples: [base: string, conjugated: string, meaningDe?: string][];
}

export interface FormLesson {
  id: FormId;
  level: JlptLevel;
  titleDe: string;
  summaryDe: string;
  rules: FormRule[];
  /** Words that do not follow the rules, each with the reason or a way to remember it. */
  exceptions: FormRule[];
  tipDe: string;
  /** Closing practice: verbs from `CONJUGATION_VERBS` put into `verbForm`, or written-out questions. */
  verbForm?: VerbForm;
  practice: (string | FormQuestion)[];
}

export interface FormQuestion {
  promptDe: string;
  base: string;
  answer: string;
  wrong: string[];
  /** Shown after the answer. */
  explanationDe: string;
}

/** In teaching order. */
export const FORM_LESSONS: FormLesson[] = [
  {
    id: 'masu',
    level: 'N5',
    titleDe: 'Verbgruppen & ます-Form',
    summaryDe:
      'Verben stehen im Wörterbuch in der Grundform (食[た]べる, 飲[の]む). Für die höfliche ます-Form musst du wissen, zu welcher Gruppe ein Verb gehört. Alle weiteren Formen bauen darauf auf.',
    rules: [
      {
        labelDe: 'ru-Verben (Endung 〜eru oder 〜iru)',
        ruleDe: 'る weg, ます dran.',
        examples: [['食[た]べる', '食[た]べます'], ['見[み]る', '見[み]ます']],
      },
      {
        labelDe: 'u-Verben (alle anderen Endungen)',
        ruleDe: 'Letzte Silbe von der u- in die i-Reihe, dann ます: む → み, く → き, う → い.',
        examples: [['飲[の]む', '飲[の]みます'], ['行[い]く', '行[い]きます'], ['買[か]う', '買[か]います']],
      },
      {
        labelDe: 'Verneinung & Vergangenheit',
        ruleDe: 'Nur ます ändert sich: ません (nicht), ました (Vergangenheit), ませんでした (nicht, Vergangenheit).',
        examples: [['飲[の]みます', '飲[の]みません'], ['飲[の]みます', '飲[の]みました'], ['飲[の]みます', '飲[の]みませんでした']],
      },
    ],
    exceptions: [
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: '帰[かえ]る, 入[はい]る, 走[はし]る, 知[し]る und 切[き]る (schneiden) enden auf 〜eru oder 〜iru, sind aber u-Verben: る wird zu り. Diese fünf lernst du am besten auswendig, in jeder Form fallen sie gleich aus der Reihe.',
        examples: [['帰[かえ]る', '帰[かえ]ります'], ['入[はい]る', '入[はい]ります'], ['知[し]る', '知[し]ります']],
      },
      {
        labelDe: 'Gleicher Klang, andere Gruppe',
        ruleDe: 'きる gibt es zweimal: 着[き]る (anziehen) ist ein ru-Verb, 切[き]る (schneiden) ein u-Verb.',
        examples: [['着[き]る', '着[き]ます', 'anziehen'], ['切[き]る', '切[き]ります', 'schneiden']],
      },
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Die einzigen zwei ganz unregelmäßigen Verben. Bei 来[く]る ändert sich je nach Form auch die Lesung: く, き oder こ. Verben mit する am Ende gehen wie する.',
        examples: [['する', 'します'], ['来[く]る', '来[き]ます'], ['勉強[べんきょう]する', '勉強[べんきょう]します']],
      },
    ],
    tipDe:
      'Endet ein Verb auf 〜aru, 〜uru oder 〜oru, ist es immer ein u-Verb (außer 来[く]る und する). Nur bei 〜eru und 〜iru musst du aufpassen.',
    practice: ['起きる', '読む', '書く', '帰る', '着る', '切る', '来る'],
    verbForm: 'masu',
  },
  {
    id: 'adj',
    level: 'N5',
    titleDe: 'Adjektive beugen',
    summaryDe:
      'い-Adjektive ändern ihre eigene Endung. な-Adjektive bleiben gleich, bei ihnen ändert sich nur das Wort dahinter. Höflich hängst du an die い-Formen einfach です an.',
    rules: [
      {
        labelDe: 'い-Adjektive',
        ruleDe: 'い weg, dann くない (nicht), かった (war), くなかった (war nicht), くて (und), く (Adverb).',
        examples: [
          ['高[たか]い', '高[たか]くない'],
          ['高[たか]い', '高[たか]かった'],
          ['高[たか]い', '高[たか]くなかった'],
          ['高[たか]い', '高[たか]くて'],
        ],
      },
      {
        labelDe: 'な-Adjektive',
        ruleDe: 'じゃない (nicht), だった (war), じゃなかった (war nicht), で (und), に (Adverb).',
        examples: [
          ['静[しず]か', '静[しず]かじゃない'],
          ['静[しず]か', '静[しず]かだった'],
          ['静[しず]か', '静[しず]かじゃなかった'],
          ['静[しず]か', '静[しず]かで'],
        ],
      },
    ],
    exceptions: [
      {
        labelDe: 'いい (gut)',
        ruleDe: 'Kommt vom älteren Wort よい. Deshalb beginnt jede gebeugte Form mit よ, nur いい selbst bleibt.',
        examples: [['いい', 'よくない'], ['いい', 'よかった'], ['いい', 'よくなかった'], ['いい', 'よくて']],
      },
      {
        labelDe: 'な-Adjektive, die auf い enden',
        ruleDe: 'きれい, 嫌[きら]い und 有名[ゆうめい] sehen aus wie い-Adjektive, sind aber な-Adjektive. Das い gehört fest zum Wort und bleibt stehen.',
        examples: [['きれい', 'きれいじゃない'], ['嫌[きら]い', '嫌[きら]いだった'], ['有名[ゆうめい]', '有名[ゆうめい]で']],
      },
    ],
    tipDe: 'Im Zweifel hilft die Form vor einem Nomen: Mit な (きれいな部屋[へや]) ist es ein な-Adjektiv, ohne (高[たか]い山[やま]) ein い-Adjektiv.',
    practice: [
      { promptDe: 'Bilde die Verneinung (nicht …) von:', base: '新[あたら]しい', answer: '新[あたら]しくない', wrong: ['新[あたら]しいじゃない', '新[あたら]しじゃない'], explanationDe: 'い-Adjektiv: い fällt weg, くない kommt dran.' },
      { promptDe: 'Bilde die Verneinung (nicht …) von:', base: '元気[げんき]', answer: '元気[げんき]じゃない', wrong: ['元気[げんき]くない', '元気[げんき]ない'], explanationDe: 'な-Adjektiv: Das Wort bleibt gleich, じゃない kommt dran.' },
      { promptDe: 'Bilde die Vergangenheit (war …) von:', base: '寒[さむ]い', answer: '寒[さむ]かった', wrong: ['寒[さむ]いだった', '寒[さむ]くた'], explanationDe: 'い-Adjektiv: い fällt weg, かった kommt dran.' },
      { promptDe: 'Bilde die Vergangenheit (war …) von:', base: 'いい', answer: 'よかった', wrong: ['いかった', 'いいだった'], explanationDe: 'Ausnahme: いい wird mit よ gebeugt.' },
      { promptDe: 'Bilde die Verneinung (nicht …) von:', base: 'きれい', answer: 'きれいじゃない', wrong: ['きれくない', 'きれいくない'], explanationDe: 'Ausnahme: きれい endet auf い, ist aber ein な-Adjektiv.' },
      { promptDe: 'Bilde die て-Form (… und …) von:', base: '高[たか]い', answer: '高[たか]くて', wrong: ['高[たか]いて', '高[たか]いで'], explanationDe: 'い-Adjektiv: い fällt weg, くて kommt dran.' },
    ],
  },
  {
    id: 'te',
    level: 'N5',
    titleDe: 'て-Form',
    summaryDe:
      'Die て-Form verbindet Handlungen und steckt in vielen Mustern: 〜てください (bitte), 〜ています (gerade dabei), 〜てもいい (dürfen).',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, て dran.',
        examples: [['食[た]べる', '食[た]べて'], ['見[み]る', '見[み]て']],
      },
      {
        labelDe: 'u-Verben auf う, つ, る',
        ruleDe: 'Endung wird って.',
        examples: [['買[か]う', '買[か]って'], ['待[ま]つ', '待[ま]って'], ['帰[かえ]る', '帰[かえ]って']],
      },
      {
        labelDe: 'u-Verben auf む, ぶ, ぬ',
        ruleDe: 'Endung wird んで.',
        examples: [['飲[の]む', '飲[の]んで'], ['遊[あそ]ぶ', '遊[あそ]んで']],
      },
      {
        labelDe: 'u-Verben auf く, ぐ, す',
        ruleDe: 'く → いて, ぐ → いで, す → して.',
        examples: [['書[か]く', '書[か]いて'], ['泳[およ]ぐ', '泳[およ]いで'], ['話[はな]す', '話[はな]して']],
      },
    ],
    exceptions: [
      {
        labelDe: '行[い]く',
        ruleDe: 'Verben auf く bekommen いて, nur 行[い]く bekommt って.',
        examples: [['書[か]く', '書[か]いて'], ['行[い]く', '行[い]って']],
      },
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: '帰[かえ]る, 入[はい]る, 走[はし]る, 知[し]る und 切[き]る (schneiden) bekommen って, nicht nur て.',
        examples: [['帰[かえ]る', '帰[かえ]って'], ['走[はし]る', '走[はし]って'], ['切[き]る', '切[き]って', 'schneiden'], ['着[き]る', '着[き]て', 'anziehen']],
      },
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Unregelmäßig. 来[く]る liest du hier き.',
        examples: [['する', 'して'], ['来[く]る', '来[き]て']],
      },
    ],
    tipDe: 'Zeit und Höflichkeit zeigt nur das letzte Verb im Satz, die て-Form selbst bleibt immer gleich.',
    practice: ['起きる', '会う', '読む', '聞く', '行く', '帰る', '来る'],
    verbForm: 'te',
  },
  {
    id: 'nai',
    level: 'N5',
    titleDe: 'ない-Form (einfache Verneinung)',
    summaryDe:
      'Die einfache Verneinung brauchst du unter Freunden und für Muster wie 〜ないでください (bitte nicht) oder 〜なければならない (müssen).',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, ない dran.',
        examples: [['食[た]べる', '食[た]べない'], ['見[み]る', '見[み]ない']],
      },
      {
        labelDe: 'u-Verben',
        ruleDe: 'Letzte Silbe in die a-Reihe, dann ない: む → ま, く → か.',
        examples: [['飲[の]む', '飲[の]まない'], ['書[か]く', '書[か]かない'], ['待[ま]つ', '待[ま]たない']],
      },
      {
        labelDe: 'Weitere Formen',
        ruleDe: 'ない beugst du wie ein い-Adjektiv: なかった (Vergangenheit), なくて (und nicht).',
        examples: [['飲[の]まない', '飲[の]まなかった'], ['飲[の]まない', '飲[の]まなくて']],
      },
    ],
    exceptions: [
      {
        labelDe: 'ある',
        ruleDe: 'Die Verneinung von ある (es gibt) ist einfach ない. あらない gibt es nicht.',
        examples: [['ある', 'ない'], ['ある', 'なかった']],
      },
      {
        labelDe: 'Verben auf う',
        ruleDe: 'う wird zu わ, nicht zu あ. Früher hatten diese Verben ein w, vor a ist es geblieben.',
        examples: [['買[か]う', '買[か]わない'], ['言[い]う', '言[い]わない']],
      },
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: 'Bei 帰[かえ]る, 入[はい]る, 走[はし]る, 知[し]る und 切[き]る (schneiden) wird る zu ら.',
        examples: [['帰[かえ]る', '帰[かえ]らない'], ['知[し]る', '知[し]らない'], ['切[き]る', '切[き]らない', 'schneiden'], ['着[き]る', '着[き]ない', 'anziehen']],
      },
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Unregelmäßig. 来[く]る liest du hier こ.',
        examples: [['する', 'しない'], ['来[く]る', '来[こ]ない']],
      },
    ],
    tipDe: '飲[の]みません und 飲[の]まない bedeuten dasselbe, nur die Höflichkeit ist anders.',
    practice: ['寝る', '読む', '会う', '入る', 'ある', '来る'],
    verbForm: 'nai',
  },
  {
    id: 'ta',
    level: 'N5',
    titleDe: 'た-Form (einfache Vergangenheit)',
    summaryDe:
      'Die einfache Vergangenheit steckt in Mustern wie 〜たことがある (schon einmal) und 〜たほうがいい (besser). Du bildest sie wie die て-Form, nur mit た und だ.',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, た dran.',
        examples: [['食[た]べる', '食[た]べた'], ['見[み]る', '見[み]た']],
      },
      {
        labelDe: 'u-Verben auf う, つ, る',
        ruleDe: 'Endung wird った.',
        examples: [['買[か]う', '買[か]った'], ['待[ま]つ', '待[ま]った'], ['帰[かえ]る', '帰[かえ]った']],
      },
      {
        labelDe: 'u-Verben auf む, ぶ, ぬ',
        ruleDe: 'Endung wird んだ.',
        examples: [['飲[の]む', '飲[の]んだ'], ['遊[あそ]ぶ', '遊[あそ]んだ']],
      },
      {
        labelDe: 'u-Verben auf く, ぐ, す',
        ruleDe: 'く → いた, ぐ → いだ, す → した.',
        examples: [['書[か]く', '書[か]いた'], ['泳[およ]ぐ', '泳[およ]いだ'], ['話[はな]す', '話[はな]した']],
      },
    ],
    exceptions: [
      {
        labelDe: '行[い]く',
        ruleDe: 'Wie bei der て-Form: った statt いた.',
        examples: [['書[か]く', '書[か]いた'], ['行[い]く', '行[い]った']],
      },
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: '帰[かえ]る, 入[はい]る, 走[はし]る, 知[し]る und 切[き]る (schneiden) bekommen った, nicht nur た.',
        examples: [['帰[かえ]る', '帰[かえ]った'], ['入[はい]る', '入[はい]った'], ['切[き]る', '切[き]った', 'schneiden'], ['着[き]る', '着[き]た', 'anziehen']],
      },
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Unregelmäßig. 来[く]る liest du hier き.',
        examples: [['する', 'した'], ['来[く]る', '来[き]た']],
      },
    ],
    tipDe: 'Kennst du die て-Form, tausche nur den letzten Laut: 飲[の]んで → 飲[の]んだ, 書[か]いて → 書[か]いた.',
    practice: ['起きる', '会う', '読む', '話す', '行く', '走る'],
    verbForm: 'ta',
  },
  {
    id: 'potential',
    level: 'N4',
    titleDe: 'Potential (können)',
    summaryDe: 'Mit der Potentialform sagst du, dass jemand etwas kann oder dass etwas möglich ist.',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, られる dran.',
        examples: [['食[た]べる', '食[た]べられる'], ['見[み]る', '見[み]られる']],
      },
      {
        labelDe: 'u-Verben',
        ruleDe: 'Letzte Silbe in die e-Reihe, dann る: む → め, く → け.',
        examples: [['飲[の]む', '飲[の]める'], ['書[か]く', '書[か]ける'], ['買[か]う', '買[か]える']],
      },
    ],
    exceptions: [
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'する wird durch ein eigenes Wort ersetzt: できる. 来[く]る liest du hier こ.',
        examples: [['する', 'できる'], ['勉強[べんきょう]する', '勉強[べんきょう]できる'], ['来[く]る', '来[こ]られる']],
      },
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: '帰[かえ]る, 入[はい]る, 走[はし]る und 切[き]る (schneiden) bekommen nur れる, nicht られる.',
        examples: [['帰[かえ]る', '帰[かえ]れる'], ['走[はし]る', '走[はし]れる'], ['着[き]る', '着[き]られる', 'anziehen']],
      },
      {
        labelDe: 'Kurzform ohne ら',
        ruleDe: 'Im Alltag lassen viele bei ru-Verben und 来[く]る das ら weg. In Prüfungen und Texten gilt die lange Form.',
        examples: [['食[た]べられる', '食[た]べれる'], ['来[こ]られる', '来[こ]れる']],
      },
      {
        labelDe: 'Verben ohne Potentialform',
        ruleDe: 'わかる (verstehen) und ある (es gibt) drücken schon einen Zustand aus und bekommen keine Potentialform. „Ich kann es verstehen“ heißt einfach わかります.',
        examples: [],
      },
    ],
    tipDe: 'Das Ergebnis ist immer ein ru-Verb: 飲[の]めます, 飲[の]めない, 飲[の]めた.',
    practice: ['起きる', '読む', '帰る', 'する', '来る'],
    verbForm: 'potential',
  },
  {
    id: 'volitional',
    level: 'N4',
    titleDe: 'Absichtsform (〜よう / 〜おう)',
    summaryDe: 'Die einfache Form von 〜ましょう: „lass uns …“ oder zusammen mit と思[おも]う „ich habe vor …“.',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, よう dran.',
        examples: [['食[た]べる', '食[た]べよう'], ['見[み]る', '見[み]よう']],
      },
      {
        labelDe: 'u-Verben',
        ruleDe: 'Letzte Silbe in die o-Reihe, dann う: む → も, く → こ.',
        examples: [['飲[の]む', '飲[の]もう'], ['行[い]く', '行[い]こう'], ['買[か]う', '買[か]おう']],
      },
    ],
    exceptions: [
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: 'Bei 帰[かえ]る, 入[はい]る, 走[はし]る und 切[き]る (schneiden) wird る zu ろ, dann う.',
        examples: [['帰[かえ]る', '帰[かえ]ろう'], ['入[はい]る', '入[はい]ろう'], ['切[き]る', '切[き]ろう', 'schneiden'], ['着[き]る', '着[き]よう', 'anziehen']],
      },
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Unregelmäßig. 来[く]る liest du hier こ.',
        examples: [['する', 'しよう'], ['来[く]る', '来[こ]よう']],
      },
    ],
    tipDe: '行[い]きましょう und 行[い]こう bedeuten dasselbe, 行[い]こう sagst du nur unter Freunden.',
    practice: ['寝る', '読む', '帰る', 'する', '来る'],
    verbForm: 'volitional',
  },
  {
    id: 'ba',
    level: 'N4',
    titleDe: 'ば-Form (wenn …)',
    summaryDe: 'Die ば-Form nennt eine Bedingung: „wenn das gegeben ist, dann …“.',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, れば dran.',
        examples: [['食[た]べる', '食[た]べれば'], ['見[み]る', '見[み]れば']],
      },
      {
        labelDe: 'u-Verben',
        ruleDe: 'Letzte Silbe in die e-Reihe, dann ば: む → め, く → け.',
        examples: [['飲[の]む', '飲[の]めば'], ['行[い]く', '行[い]けば'], ['買[か]う', '買[か]えば']],
      },
      {
        labelDe: 'い-Adjektive & Verneinung',
        ruleDe: 'い weg, ければ dran. Das gilt auch für ない.',
        examples: [['高[たか]い', '高[たか]ければ'], ['飲[の]まない', '飲[の]まなければ']],
      },
    ],
    exceptions: [
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Hier ausnahmsweise ganz normal: る wird zu れば, und 来[く]る bleibt bei く.',
        examples: [['する', 'すれば'], ['来[く]る', '来[く]れば']],
      },
      {
        labelDe: 'いい',
        ruleDe: 'Wie immer mit よ.',
        examples: [['いい', 'よければ']],
      },
      {
        labelDe: 'な-Adjektive und Nomen',
        ruleDe: 'Sie haben keine eigene ば-Form, stattdessen kommt なら dahinter. Das gilt auch für きれい und 嫌[きら]い.',
        examples: [['静[しず]か', '静[しず]かなら'], ['きれい', 'きれいなら']],
      },
      {
        labelDe: 'Verneinung von ある',
        ruleDe: 'Aus ない wird なければ.',
        examples: [['ある', 'なければ']],
      },
    ],
    tipDe: 'Bei u-Verben sieht die Form fast wie das Potential aus: 飲[の]める (kann trinken), 飲[の]めば (wenn man trinkt).',
    practice: ['起きる', '読む', '帰る', 'する', '来る'],
    verbForm: 'ba',
  },
  {
    id: 'passive',
    level: 'N4',
    titleDe: 'Passiv (〜れる / 〜られる)',
    summaryDe: 'Mit dem Passiv sagst du, was mit jemandem oder etwas gemacht wird.',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, られる dran, genau wie beim Potential.',
        examples: [['食[た]べる', '食[た]べられる'], ['見[み]る', '見[み]られる']],
      },
      {
        labelDe: 'u-Verben',
        ruleDe: 'Letzte Silbe in die a-Reihe, dann れる: む → ま, く → か.',
        examples: [['読[よ]む', '読[よ]まれる'], ['書[か]く', '書[か]かれる']],
      },
    ],
    exceptions: [
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Unregelmäßig. 来[く]る liest du hier こ, die Form ist dieselbe wie beim Potential.',
        examples: [['する', 'される'], ['来[く]る', '来[こ]られる']],
      },
      {
        labelDe: 'Verben auf う',
        ruleDe: 'う wird zu わ, nicht zu あ.',
        examples: [['言[い]う', '言[い]われる'], ['買[か]う', '買[か]われる']],
      },
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: 'Bei 知[し]る, 切[き]る (schneiden), 入[はい]る, 走[はし]る und 帰[かえ]る wird る zu ら, dann れる. Das Ergebnis endet also auch auf られる, anders als das Potential 切[き]れる.',
        examples: [['切[き]る', '切[き]られる', 'schneiden'], ['知[し]る', '知[し]られる']],
      },
    ],
    tipDe: 'Wer es tut, bekommt に: 先生[せんせい]に言[い]われました.',
    practice: ['教える', '飲む', '言う', 'する', '来る'],
    verbForm: 'passive',
  },
  {
    id: 'causative',
    level: 'N4',
    titleDe: 'Kausativ (〜せる / 〜させる)',
    summaryDe: 'Mit dem Kausativ lässt oder macht man jemanden etwas tun.',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, させる dran.',
        examples: [['食[た]べる', '食[た]べさせる'], ['見[み]る', '見[み]させる']],
      },
      {
        labelDe: 'u-Verben',
        ruleDe: 'Letzte Silbe in die a-Reihe, dann せる: む → ま, く → か.',
        examples: [['飲[の]む', '飲[の]ませる'], ['行[い]く', '行[い]かせる']],
      },
    ],
    exceptions: [
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Unregelmäßig. 来[く]る liest du hier こ.',
        examples: [['する', 'させる'], ['来[く]る', '来[こ]させる']],
      },
      {
        labelDe: 'Verben auf う',
        ruleDe: 'う wird zu わ, nicht zu あ.',
        examples: [['買[か]う', '買[か]わせる'], ['言[い]う', '言[い]わせる']],
      },
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: 'Bei 帰[かえ]る, 入[はい]る, 走[はし]る, 知[し]る und 切[き]る (schneiden) wird る zu ら, dann せる.',
        examples: [['帰[かえ]る', '帰[かえ]らせる'], ['走[はし]る', '走[はし]らせる'], ['着[き]る', '着[き]させる', 'anziehen']],
      },
    ],
    tipDe: '〜させてください heißt „bitte lassen Sie mich …“.',
    practice: ['起きる', '読む', '習う', '帰る', '来る'],
    verbForm: 'causative',
  },
  {
    id: 'causativePassive',
    level: 'N4',
    titleDe: 'Kausativ-Passiv (gezwungen werden)',
    summaryDe: 'Kausativ und Passiv zusammen: Jemand muss etwas tun, das er nicht will.',
    rules: [
      {
        labelDe: 'ru-Verben',
        ruleDe: 'る weg, させられる dran.',
        examples: [['食[た]べる', '食[た]べさせられる'], ['見[み]る', '見[み]させられる']],
      },
      {
        labelDe: 'u-Verben',
        ruleDe: 'Letzte Silbe in die a-Reihe, dann される: む → ま, つ → た.',
        examples: [['飲[の]む', '飲[の]まされる'], ['待[ま]つ', '待[ま]たされる']],
      },
    ],
    exceptions: [
      {
        labelDe: 'Verben auf す',
        ruleDe: 'Hier geht nur die lange Form させられる, さされる sagt man nicht.',
        examples: [['話[はな]す', '話[はな]させられる'], ['貸[か]す', '貸[か]させられる']],
      },
      {
        labelDe: 'する und 来[く]る',
        ruleDe: 'Unregelmäßig. 来[く]る liest du hier こ.',
        examples: [['する', 'させられる'], ['来[く]る', '来[こ]させられる']],
      },
      {
        labelDe: 'Lange Form der u-Verben',
        ruleDe: 'Neben 飲[の]まされる gibt es auch 飲[の]ませられる. Beides ist richtig, die kurze Form hörst du öfter.',
        examples: [['飲[の]む', '飲[の]ませられる']],
      },
      {
        labelDe: 'u-Verben, die wie ru-Verben aussehen',
        ruleDe: 'Bei 帰[かえ]る, 入[はい]る, 走[はし]る und 切[き]る (schneiden) wird る zu ら, dann される.',
        examples: [['帰[かえ]る', '帰[かえ]らされる'], ['走[はし]る', '走[はし]らされる']],
      },
    ],
    tipDe: 'Wer dich zwingt, bekommt に: 母[はは]に野菜[やさい]を食[た]べさせられました.',
    practice: ['教える', '読む', '話す', 'する', '来る'],
    verbForm: 'causativePassive',
  },
];

export const FORM_LESSON_BY_ID = new Map(FORM_LESSONS.map((lesson) => [lesson.id, lesson]));
