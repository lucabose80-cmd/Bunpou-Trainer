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

interface FormRule {
  labelDe: string;
  ruleDe: string;
  /** `[base, conjugated]`, both with ruby. */
  examples: [string, string][];
}

export interface FormLesson {
  id: FormId;
  level: JlptLevel;
  titleDe: string;
  summaryDe: string;
  rules: FormRule[];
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
        labelDe: 'Unregelmäßig (nur zwei)',
        ruleDe: 'Auswendig lernen.',
        examples: [['する', 'します'], ['来[く]る', '来[き]ます']],
      },
      {
        labelDe: 'Verneinung & Vergangenheit',
        ruleDe: 'Nur ます ändert sich: ません (nicht), ました (Vergangenheit), ませんでした (nicht, Vergangenheit).',
        examples: [['飲[の]みます', '飲[の]みません'], ['飲[の]みます', '飲[の]みました'], ['飲[の]みます', '飲[の]みませんでした']],
      },
    ],
    tipDe:
      'Ausnahmen: 帰[かえ]る, 入[はい]る, 走[はし]る, 知[し]る und 切[き]る enden auf 〜eru / 〜iru, sind aber u-Verben: 帰[かえ]ります.',
    practice: ['起きる', '読む', '書く', '帰る', '来る'],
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
      {
        labelDe: 'Ausnahme いい',
        ruleDe: 'Gebeugt wird mit よ.',
        examples: [['いい', 'よくない'], ['いい', 'よかった']],
      },
    ],
    tipDe: 'きれい und 嫌[きら]い enden auf い, sind aber な-Adjektive: きれいじゃない.',
    practice: [
      { promptDe: 'Bilde die Verneinung (nicht …) von:', base: '新[あたら]しい', answer: '新[あたら]しくない', wrong: ['新[あたら]しいじゃない', '新[あたら]しじゃない'] },
      { promptDe: 'Bilde die Verneinung (nicht …) von:', base: '元気[げんき]', answer: '元気[げんき]じゃない', wrong: ['元気[げんき]くない', '元気[げんき]ない'] },
      { promptDe: 'Bilde die Vergangenheit (war …) von:', base: '寒[さむ]い', answer: '寒[さむ]かった', wrong: ['寒[さむ]いだった', '寒[さむ]くた'] },
      { promptDe: 'Bilde die Vergangenheit (war …) von:', base: 'いい', answer: 'よかった', wrong: ['いかった', 'いいだった'] },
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
      {
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen, auch 行[い]く fällt aus der Reihe.',
        examples: [['する', 'して'], ['来[く]る', '来[き]て'], ['行[い]く', '行[い]って']],
      },
    ],
    tipDe: 'Zeit und Höflichkeit zeigt nur das letzte Verb im Satz, die て-Form selbst bleibt immer gleich.',
    practice: ['起きる', '会う', '読む', '聞く', '行く'],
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
        ruleDe: 'Letzte Silbe in die a-Reihe, dann ない: む → ま, く → か. Achtung: う wird zu わ.',
        examples: [['飲[の]む', '飲[の]まない'], ['書[か]く', '書[か]かない'], ['買[か]う', '買[か]わない']],
      },
      {
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen. Die Verneinung von ある ist einfach ない.',
        examples: [['する', 'しない'], ['来[く]る', '来[こ]ない'], ['ある', 'ない']],
      },
      {
        labelDe: 'Weitere Formen',
        ruleDe: 'ない beugst du wie ein い-Adjektiv: なかった (Vergangenheit), なくて (und nicht).',
        examples: [['飲[の]まない', '飲[の]まなかった'], ['飲[の]まない', '飲[の]まなくて']],
      },
    ],
    tipDe: '飲[の]みません und 飲[の]まない bedeuten dasselbe, nur die Höflichkeit ist anders.',
    practice: ['寝る', '読む', '会う', '来る'],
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
      {
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen, auch 行[い]く fällt aus der Reihe.',
        examples: [['する', 'した'], ['来[く]る', '来[き]た'], ['行[い]く', '行[い]った']],
      },
    ],
    tipDe: 'Kennst du die て-Form, tausche nur den letzten Laut: 飲[の]んで → 飲[の]んだ, 書[か]いて → 書[か]いた.',
    practice: ['起きる', '会う', '読む', '話す', '行く'],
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
      {
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen.',
        examples: [['する', 'できる'], ['来[く]る', '来[こ]られる']],
      },
    ],
    tipDe: 'Das Ergebnis ist immer ein ru-Verb: 飲[の]めます, 飲[の]めない, 飲[の]めた.',
    practice: ['起きる', '読む', '話す', '来る'],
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
      {
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen.',
        examples: [['する', 'しよう'], ['来[く]る', '来[こ]よう']],
      },
    ],
    tipDe: '行[い]きましょう und 行[い]こう bedeuten dasselbe, 行[い]こう sagst du nur unter Freunden.',
    practice: ['寝る', '読む', '帰る', '来る'],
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
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen.',
        examples: [['する', 'すれば'], ['来[く]る', '来[く]れば']],
      },
      {
        labelDe: 'い-Adjektive & Verneinung',
        ruleDe: 'い weg, ければ dran. Das gilt auch für ない.',
        examples: [['高[たか]い', '高[たか]ければ'], ['飲[の]まない', '飲[の]まなければ'], ['いい', 'よければ']],
      },
    ],
    tipDe: 'Bei Nomen und な-Adjektiven nimmst du stattdessen なら: 静[しず]かなら.',
    practice: ['起きる', '読む', '待つ', 'する'],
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
        ruleDe: 'Letzte Silbe in die a-Reihe, dann れる. Achtung: う wird zu わ.',
        examples: [['読[よ]む', '読[よ]まれる'], ['書[か]く', '書[か]かれる'], ['言[い]う', '言[い]われる']],
      },
      {
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen.',
        examples: [['する', 'される'], ['来[く]る', '来[こ]られる']],
      },
    ],
    tipDe: 'Wer es tut, bekommt に: 先生[せんせい]に言[い]われました.',
    practice: ['教える', '飲む', '聞く', 'する'],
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
        ruleDe: 'Letzte Silbe in die a-Reihe, dann せる. Achtung: う wird zu わ.',
        examples: [['飲[の]む', '飲[の]ませる'], ['行[い]く', '行[い]かせる'], ['習[なら]う', '習[なら]わせる']],
      },
      {
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen.',
        examples: [['する', 'させる'], ['来[く]る', '来[こ]させる']],
      },
    ],
    tipDe: '〜させてください heißt „bitte lassen Sie mich …“.',
    practice: ['起きる', '読む', '待つ', '来る'],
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
        ruleDe: 'Letzte Silbe in die a-Reihe, dann される. Verben auf す bekommen させられる.',
        examples: [['飲[の]む', '飲[の]まされる'], ['待[ま]つ', '待[ま]たされる'], ['話[はな]す', '話[はな]させられる']],
      },
      {
        labelDe: 'Unregelmäßig',
        ruleDe: 'Auswendig lernen.',
        examples: [['する', 'させられる'], ['来[く]る', '来[こ]させられる']],
      },
    ],
    tipDe: 'Wer dich zwingt, bekommt に: 母[はは]に野菜[やさい]を食[た]べさせられました.',
    practice: ['教える', '読む', '書く', 'する'],
    verbForm: 'causativePassive',
  },
];

export const FORM_LESSON_BY_ID = new Map(FORM_LESSONS.map((lesson) => [lesson.id, lesson]));
