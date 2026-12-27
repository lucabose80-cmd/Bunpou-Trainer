import { JlptLevel } from '../types/grammar';

export interface ReadingQuestion {
  id: string;
  questionDe: string;
  choices: string[];
  answer: string;
  explanationDe: string;
}

export interface ReadingPassage {
  id: string;
  level: JlptLevel;
  title: string;
  genreDe: string;
  textJp: string; // Inline Furigana: 漢字[かんじ]
  summaryDe: string;
  glossary: { jp: string; reading: string; de: string }[];
  questions: ReadingQuestion[];
}

export const READING_BANK: ReadingPassage[] = [
  {
    id: 'br-n5-1',
    level: 'N5',
    title: '朝[あさ]のコーヒー',
    genreDe: 'Alltag',
    textJp:
      'わたしは毎朝[まいあさ]カフェでコーヒーを飲[の]みます。ときどきパンも食[た]べます。今日[きょう]は時間[じかん]がなかったから、コーヒーだけ買[か]って、駅[えき]へ行[い]きました。',
    summaryDe: 'Ein schneller Morgenkaffee auf dem Weg zum Bahnhof.',
    glossary: [
      { jp: '毎朝', reading: 'まいあさ', de: 'jeden Morgen' },
      { jp: 'ときどき', reading: 'ときどき', de: 'manchmal' },
      { jp: '〜だけ', reading: 'だけ', de: 'nur' },
    ],
    questions: [
      {
        id: 'brq-n5-1a',
        questionDe: 'Was hat die Person heute Morgen gekauft?',
        choices: ['Nur Kaffee', 'Kaffee und Brot', 'Nur Brot'],
        answer: 'Nur Kaffee',
        explanationDe: '„コーヒーだけ買[か]って“ = kaufte nur Kaffee.',
      },
      {
        id: 'brq-n5-1b',
        questionDe: 'Warum hat sie heute kein Brot gekauft?',
        choices: ['Sie hatte keinen Hunger', 'Sie hatte keine Zeit', 'Das Café war geschlossen'],
        answer: 'Sie hatte keine Zeit',
        explanationDe: '„時間[じかん]がなかったから“ = weil keine Zeit war.',
      },
      {
        id: 'brq-n5-1c',
        questionDe: 'Wohin ist sie danach gegangen?',
        choices: ['In die Schule', 'Zum Bahnhof', 'Nach Hause'],
        answer: 'Zum Bahnhof',
        explanationDe: '„駅[えき]へ行[い]きました“ = ging zum Bahnhof.',
      },
    ],
  },
  {
    id: 'br-n5-2',
    level: 'N5',
    title: 'コンビニで買[か]い物[もの]',
    genreDe: 'Einkaufen',
    textJp:
      '仕事[しごと]の後[あと]でコンビニへ行[い]きました。おにぎりを二[ふた]つと、冷[つめ]たいお茶[ちゃ]を一本[いっぽん]買[か]いました。全部[ぜんぶ]で五百円[ごひゃくえん]でした。',
    summaryDe: 'Kurzer Einkauf im Konbini nach der Arbeit.',
    glossary: [
      { jp: '仕事の後で', reading: 'しごとのあとで', de: 'nach der Arbeit' },
      { jp: '冷たい', reading: 'つめたい', de: 'kalt (Getränke)' },
      { jp: '全部で', reading: 'ぜんぶで', de: 'insgesamt' },
    ],
    questions: [
      {
        id: 'brq-n5-2a',
        questionDe: 'Wann war die Person im Konbini?',
        choices: ['Vor der Arbeit', 'Nach der Arbeit', 'In der Mittagspause'],
        answer: 'Nach der Arbeit',
        explanationDe: '„仕事[しごと]の後[あと]で“ = nach der Arbeit.',
      },
      {
        id: 'brq-n5-2b',
        questionDe: 'Was hat sie gekauft?',
        choices: ['2 Onigiri und 1 kalten Tee', '1 Sandwich und 2 Kaffee', 'Nudeln und Wasser'],
        answer: '2 Onigiri und 1 kalten Tee',
        explanationDe: '„おにぎりを二[ふた]つと、冷[つめ]たいお茶[ちゃ]を一本[いっぽん]“.',
      },
      {
        id: 'brq-n5-2c',
        questionDe: 'Wie viel hat alles zusammen gekostet?',
        choices: ['300 Yen', '500 Yen', '800 Yen'],
        answer: '500 Yen',
        explanationDe: '„全部[ぜんぶ]で五百円[ごひゃくえん]でした“ = insgesamt 500 Yen.',
      },
    ],
  },
  {
    id: 'br-n5-3',
    level: 'N5',
    title: '東京[とうきょう]への電車[でんしゃ]',
    genreDe: 'Unterwegs',
    textJp:
      '日曜日[にちようび]の午前[ごぜん]、新幹線[しんかんせん]で東京[とうきょう]へ行[い]きました。電車[でんしゃ]は早[はや]くて、とてもきれいでした。駅[えき]で友[とも]だちに会[あ]いました。',
    summaryDe: 'Mit dem Shinkansen am Sonntagmorgen nach Tokio.',
    glossary: [
      { jp: '新幹線', reading: 'しんかんせん', de: 'Shinkansen (Schnellzug)' },
      { jp: '早い', reading: 'はやい', de: 'schnell' },
      { jp: '会いました', reading: 'あいました', de: 'hat getroffen' },
    ],
    questions: [
      {
        id: 'brq-n5-3a',
        questionDe: 'Wie fuhr die Person nach Tokio?',
        choices: ['Mit dem Bus', 'Mit dem Shinkansen', 'Mit dem Auto'],
        answer: 'Mit dem Shinkansen',
        explanationDe: '„新幹線[しんかんせん]で東京[とうきょう]へ行[い]きました“.',
      },
      {
        id: 'brq-n5-3b',
        questionDe: 'Wann fand die Fahrt statt?',
        choices: ['Samstagabend', 'Sonntagvormittag', 'Montagmorgen'],
        answer: 'Sonntagvormittag',
        explanationDe: '„日曜日[にちようび]の午前[ごぜん]“ = Sonntagvormittag.',
      },
      {
        id: 'brq-n5-3c',
        questionDe: 'Wen traf sie am Bahnhof?',
        choices: ['Ihren Lehrer', 'Einen Freund', 'Ihre Schwester'],
        answer: 'Einen Freund',
        explanationDe: '„駅[えき]で友[とも]だちに会[あ]いました“.',
      },
    ],
  },
  {
    id: 'br-n5-4',
    level: 'N5',
    title: '週末[しゅうまつ]の予定[よてい]',
    genreDe: 'Freizeit',
    textJp:
      '土曜日[どようび]は部屋[へや]を掃除[そうじ]して、洗濯[せんたく]をします。日曜日[にちようび]は雨[あめ]が降[ふ]らないと思[おも]いますから、友[とも]だちと公園[こうえん]でサッカーをします。',
    summaryDe: 'Pläne für Samstag und Sonntag.',
    glossary: [
      { jp: '掃除', reading: 'そうじ', de: 'Putzen / Aufräumen' },
      { jp: '洗濯', reading: 'せんたく', de: 'Wäsche waschen' },
      { jp: '〜と思います', reading: 'とおもいます', de: 'ich denke, dass …' },
    ],
    questions: [
      {
        id: 'brq-n5-4a',
        questionDe: 'Was macht die Person am Samstag?',
        choices: ['Fußball spielen', 'Zimmer putzen & Wäsche waschen', 'Reisen'],
        answer: 'Zimmer putzen & Wäsche waschen',
        explanationDe: '„部屋[へや]を掃除[そうじ]して、洗濯[せんたく]をします“.',
      },
      {
        id: 'brq-n5-4b',
        questionDe: 'Welches Wetter erwartet sie am Sonntag?',
        choices: ['Keinen Regen', 'Starken Regen', 'Schnee'],
        answer: 'Keinen Regen',
        explanationDe: '„雨[あめ]が降[ふ]らないと思[おも]いますから“ = da ich denke, dass es nicht regnet.',
      },
      {
        id: 'brq-n5-4c',
        questionDe: 'Wo spielen sie Fußball?',
        choices: ['In der Schule', 'Im Park', 'Am Strand'],
        answer: 'Im Park',
        explanationDe: '„公園[こうえん]でサッカーをします“.',
      },
    ],
  },
  {
    id: 'br-n5-5',
    level: 'N5',
    title: 'ラーメン屋[や]さん',
    genreDe: 'Essen',
    textJp:
      '今日[きょう]の昼[ひる]、新[あたら]しいラーメン屋[や]さんへ行[い]きました。みそラーメンを食[た]べました。ちょっと辛[から]かったですが、とてもおいしかったです。また行[い]きたいです。',
    summaryDe: 'Besuch in einem neuen Ramen-Laden zu Mittag.',
    glossary: [
      { jp: '新しい', reading: 'あたらしい', de: 'neu' },
      { jp: '辛い', reading: 'からい', de: 'scharf' },
      { jp: 'また', reading: 'また', de: 'wieder / nochmal' },
    ],
    questions: [
      {
        id: 'brq-n5-5a',
        questionDe: 'Was wurde gegessen?',
        choices: ['Miso-Ramen', 'Shoyu-Ramen', 'Curry'],
        answer: 'Miso-Ramen',
        explanationDe: '„みそラーメンを食[た]べました“.',
      },
      {
        id: 'brq-n5-5b',
        questionDe: 'Wie hat es geschmeckt?',
        choices: ['Zu salzig', 'Etwas scharf, aber sehr lecker', 'Gar nicht gut'],
        answer: 'Etwas scharf, aber sehr lecker',
        explanationDe: '„ちょっと辛[から]かったですが、とてもおいしかったです“.',
      },
      {
        id: 'brq-n5-5c',
        questionDe: 'Möchte die Person wieder hingehen?',
        choices: ['Ja', 'Nein', 'Steht nicht im Text'],
        answer: 'Ja',
        explanationDe: '„また行[い]きたいです“ = ich möchte wieder hingehen.',
      },
    ],
  },
  {
    id: 'br-n5-6',
    level: 'N5',
    title: '犬[いぬ]の散歩[さんぽ]',
    genreDe: 'Alltag',
    textJp:
      'うちには小[ちい]さい犬[いぬ]がいます。名前[なまえ]は「ポチ」です。毎晩[まいばん]六時[ろくじ]に私[わたし]はポチと一緒[いっしょ]に川[かわ]の近[ちか]くを散歩[さんぽ]します。',
    summaryDe: 'Abendspaziergang mit dem kleinen Hund Pochi.',
    glossary: [
      { jp: '一緒', reading: 'いっしょ', de: 'zusammen' },
      { jp: '川', reading: 'かわ', de: 'Fluss' },
      { jp: '散歩する', reading: 'さんぽする', de: 'spazieren gehen' },
    ],
    questions: [
      {
        id: 'brq-n5-6a',
        questionDe: 'Wie heißt der Hund?',
        choices: ['Tama', 'Pochi', 'Hana'],
        answer: 'Pochi',
        explanationDe: '„名前[なまえ]は「ポチ」です“.',
      },
      {
        id: 'brq-n5-6b',
        questionDe: 'Wann gehen sie spazieren?',
        choices: ['Morgens um 6 Uhr', 'Abends um 6 Uhr (18 Uhr)', 'Mittags'],
        answer: 'Abends um 6 Uhr (18 Uhr)',
        explanationDe: '„毎晩[まいばん]六時[ろくじ]に“ = jeden Abend um 6 Uhr.',
      },
      {
        id: 'brq-n5-6c',
        questionDe: 'Wo gehen sie spazieren?',
        choices: ['Im Wald', 'In der Nähe des Flusses', 'Im Zentrum'],
        answer: 'In der Nähe des Flusses',
        explanationDe: '„川[かわ]の近[ちか]くを散歩[さんぽ]します“.',
      },
    ],
  },
  {
    id: 'br-n4-1',
    level: 'N4',
    title: '京都[きょうと]の旅行[りょこう]計画[けいかく]',
    genreDe: 'Reise',
    textJp:
      '来月[らいげつ]の連休[れんきゅう]に京都[きょうと]へ旅行[りょこう]するつもりです。もうホテルを予約[よやく]したので、安心[あんしん]しています。時間[じかん]があれば、奈良[なら]のお寺[てら]も見[み]に行[い]きたいと思[おも]っています。',
    summaryDe: 'Ein geplanter Kurztrip nach Kyoto und vielleicht Nara.',
    glossary: [
      { jp: '連休', reading: 'れんきゅう', de: 'mehrere freie Tage am Stück' },
      { jp: '安心する', reading: 'あんしんする', de: 'erleichtert / beruhigt sein' },
      { jp: '〜があれば', reading: 'があれば', de: 'wenn es … gibt' },
    ],
    questions: [
      {
        id: 'brq-n4-1a',
        questionDe: 'Warum ist die Person beruhigt?',
        choices: ['Das Hotel ist schon reserviert', 'Die Reise ist abgesagt', 'Sie war schon dort'],
        answer: 'Das Hotel ist schon reserviert',
        explanationDe: '„もうホテルを予約[よやく]したので、安心[あんしん]しています“.',
      },
      {
        id: 'brq-n4-1b',
        questionDe: 'Unter welcher Bedingung fährt sie nach Nara?',
        choices: ['Wenn es regnet', 'Wenn sie Zeit hat', 'Wenn der Zug billig ist'],
        answer: 'Wenn sie Zeit hat',
        explanationDe: '„時間[じかん]があれば“ = wenn es Zeit gibt.',
      },
      {
        id: 'brq-n4-1c',
        questionDe: 'Was möchte sie in Nara anschauen?',
        choices: ['Tempel', 'Ein Museum', 'Einen Zoo'],
        answer: 'Tempel',
        explanationDe: '„奈良[なら]のお寺[てら]も見[み]に行[い]きたい“.',
      },
    ],
  },
  {
    id: 'br-n4-2',
    level: 'N4',
    title: '風邪[かぜ]をひいてしまった',
    genreDe: 'Gesundheit',
    textJp:
      '昨日[きのう]は寒[さむ]かったのに、薄[うす]い服[ふく]で出[で]かけたから、風邪[かぜ]をひいてしまいました。今日[きょう]は早[はや]く寝[ね]た方[ほう]がいいと思[おも]います。',
    summaryDe: 'Erkältung nach einem kalten Tag in zu dünner Kleidung.',
    glossary: [
      { jp: '〜のに', reading: 'のに', de: 'obwohl' },
      { jp: '風邪をひく', reading: 'かぜをひく', de: 'sich erkälten' },
      { jp: '〜た方がいい', reading: 'たほうがいい', de: 'sollte besser …' },
    ],
    questions: [
      {
        id: 'brq-n4-2a',
        questionDe: 'Warum hat sich die Person erkältet?',
        choices: ['Sie ging bei Kälte dünn angezogen raus', 'Sie hat kaltes Wasser getrunken', 'Sie hat zu wenig geschlafen'],
        answer: 'Sie ging bei Kälte dünn angezogen raus',
        explanationDe: '„寒[さむ]かったのに、薄[うす]い服[ふく]で出[で]かけたから“.',
      },
      {
        id: 'brq-n4-2b',
        questionDe: 'Was sollte sie heute tun?',
        choices: ['Früh schlafen gehen', 'Sport machen', 'Viel arbeiten'],
        answer: 'Früh schlafen gehen',
        explanationDe: '„早[はや]く寝[ね]た方[ほう]がいいと思[おも]います“.',
      },
      {
        id: 'brq-n4-2c',
        questionDe: 'Was drückt „〜のに“ im ersten Satz aus?',
        choices: ['Einen Grund', 'Einen Gegensatz (obwohl)', 'Eine Bedingung'],
        answer: 'Einen Gegensatz (obwohl)',
        explanationDe: '„寒[さむ]かったのに“ = obwohl es kalt war.',
      },
    ],
  },
  {
    id: 'br-n4-3',
    level: 'N4',
    title: '日本語[にほんご]の勉強[べんきょう]',
    genreDe: 'Lernen',
    textJp:
      '半年[はんとし]前[まえ]は漢字[かんじ]がほとんど読[よ]めませんでしたが、毎日[まいにち]練習[れんしゅう]して、今[いま]は少[すこ]しずつ読[よ]めるようになりました。文法[ぶんぽう]も前[まえ]より分[わ]かりやすくなりました。',
    summaryDe: 'Deutliche Fortschritte nach einem halben Jahr täglichen Übens.',
    glossary: [
      { jp: '半年', reading: 'はんとし', de: 'ein halbes Jahr' },
      { jp: '〜ようになる', reading: 'ようになる', de: 'dazu kommen, dass man … kann' },
      { jp: '分かりやすい', reading: 'わかりやすい', de: 'leicht zu verstehen' },
    ],
    questions: [
      {
        id: 'brq-n4-3a',
        questionDe: 'Wie war es vor einem halben Jahr?',
        choices: ['Sie konnte kaum Kanji lesen', 'Sie sprach fließend', 'Sie lernte Italienisch'],
        answer: 'Sie konnte kaum Kanji lesen',
        explanationDe: '„半年前[はんとしまえ]は漢字[かんじ]がほとんど読[よ]めませんでした“.',
      },
      {
        id: 'brq-n4-3b',
        questionDe: 'Was hat sich bei der Grammatik verändert?',
        choices: ['Sie ist leichter zu verstehen geworden', 'Sie ist schwerer geworden', 'Sie wurde nicht erwähnt'],
        answer: 'Sie ist leichter zu verstehen geworden',
        explanationDe: '„文法[ぶんぽう]も前[まえ]より分[わ]かりやすくなりました“.',
      },
      {
        id: 'brq-n4-3c',
        questionDe: 'Wie wurde dieser Fortschritt erreicht?',
        choices: ['Durch tägliches Üben', 'Durch einen Urlaub', 'Durch Glück'],
        answer: 'Durch tägliches Üben',
        explanationDe: '„毎日[まいにち]練習[れんしゅう]して“ = durch tägliches Üben.',
      },
    ],
  },
  {
    id: 'br-n4-4',
    level: 'N4',
    title: '忘[わす]れた財布[さいふ]',
    genreDe: 'Alltag',
    textJp:
      'レストランで昼[ひる]ごはんを食[た]べてから、店[みせ]を出[で]ました。駅[えき]に着[つ]いたとき、財布[さいふ]がないことに気[き]づきました。急[いそ]いで店[みせ]に戻[もど]ったら、店員[てんいん]さんが預[あず]かっていてくれました。',
    summaryDe: 'Ein vergessenes Portemonnaie im Restaurant.',
    glossary: [
      { jp: '気づく', reading: 'きづく', de: 'bemerken' },
      { jp: '戻る', reading: 'もどる', de: 'zurückkehren' },
      { jp: '預かる', reading: 'あずかる', de: 'aufbewahren' },
    ],
    questions: [
      {
        id: 'brq-n4-4a',
        questionDe: 'Wann bemerkte die Person, dass der Geldbeutel fehlt?',
        choices: ['Schon im Restaurant', 'Als sie am Bahnhof ankam', 'Zu Hause'],
        answer: 'Als sie am Bahnhof ankam',
        explanationDe: '„駅[えき]に着[つ]いたとき、財布[さいふ]がないことに気[き]づきました“.',
      },
      {
        id: 'brq-n4-4b',
        questionDe: 'Was hat die Person daraufhin gemacht?',
        choices: ['Die Polizei gerufen', 'Schnell ins Restaurant zurückgegangen', 'Nach Hause gelaufen'],
        answer: 'Schnell ins Restaurant zurückgegangen',
        explanationDe: '„急[いそ]いで店[みせ]に戻[もど]ったら“.',
      },
      {
        id: 'brq-n4-4c',
        questionDe: 'Was ist mit dem Geldbeutel passiert?',
        choices: ['Er war weg', 'Ein Mitarbeiter hatte ihn aufbewahrt', 'Er lag am Bahnhof'],
        answer: 'Ein Mitarbeiter hatte ihn aufbewahrt',
        explanationDe: '„店員[てんいん]さんが預[あず]かっていてくれました“.',
      },
    ],
  },
  {
    id: 'br-n4-5',
    level: 'N4',
    title: '新[あたら]しいアルバイト',
    genreDe: 'Arbeit',
    textJp:
      '駅[えき]の前[まえ]の本屋[ほんや]でアルバイトをしています。お客[きゃく]さんに本[ほん]の場所[ばしょ]を聞[き]かれることがよくあります。最初[さいしょ]は緊張[きんちょう]しましたが、今[いま]は仕事[しごと]を楽[たの]しんでいます。',
    summaryDe: 'Erfahrungen im Nebenjob in einer Buchhandlung.',
    glossary: [
      { jp: '聞かれる', reading: 'きかれる', de: 'gefragt werden (Passiv)' },
      { jp: '緊張する', reading: 'きんちょうする', de: 'nervös sein' },
      { jp: '楽しむ', reading: 'たのしむ', de: 'genießen / Spaß haben' },
    ],
    questions: [
      {
        id: 'brq-n4-5a',
        questionDe: 'Wo arbeitet die Person?',
        choices: ['In einer Buchhandlung vor dem Bahnhof', 'In einem Supermarkt', 'In einem Hotel'],
        answer: 'In einer Buchhandlung vor dem Bahnhof',
        explanationDe: '„駅[えき]の前[まえ]の本屋[ほんや]で“.',
      },
      {
        id: 'brq-n4-5b',
        questionDe: 'Wonach fragen Kunden häufig?',
        choices: ['Nach der Uhrzeit', 'Wo bestimmte Bücher stehen', 'Nach dem Wetter'],
        answer: 'Wo bestimmte Bücher stehen',
        explanationDe: '„本[ほん]の場所[ばしょ]を聞[き]かれることがよくあります“.',
      },
      {
        id: 'brq-n4-5c',
        questionDe: 'Wie fühlt sich die Person jetzt bei der Arbeit?',
        choices: ['Immer noch sehr nervös', 'Sie hat Spaß daran', 'Gelangweilt'],
        answer: 'Sie hat Spaß daran',
        explanationDe: '„今[いま]は仕事[しごと]を楽[たの]しんでいます“.',
      },
    ],
  },
  {
    id: 'br-n4-6',
    level: 'N4',
    title: 'パーティーへの招待[しょうたい]',
    genreDe: 'Soziales',
    textJp:
      '今週[こんしゅう]の土曜日[どようび]、友[とも]だちの家[いえ]で誕生日[たんじょうび]パーティーがあります。何[なに]か飲[の]み物[もの]を持[も]って行[い]こうと思[おも]っています。少[すこ]し遅[おく]れるかもしれませんので、先[さき]に連絡[れんらく]しておきます。',
    summaryDe: 'Vorbereitung auf eine Geburtstagsparty am Samstag.',
    glossary: [
      { jp: '〜かもしれない', reading: 'かもしれない', de: 'vielleicht / möglicherweise' },
      { jp: '遅れる', reading: 'おくれる', de: 'zu spät kommen' },
      { jp: '連絡しておく', reading: 'れんらくしておく', de: 'im Voraus Bescheid geben' },
    ],
    questions: [
      {
        id: 'brq-n4-6a',
        questionDe: 'Was ist am Samstag geplant?',
        choices: ['Ein Ausflug', 'Eine Geburtstagsparty beim Freund', 'Eine Prüfung'],
        answer: 'Eine Geburtstagsparty beim Freund',
        explanationDe: '„友[とも]だちの家[いえ]で誕生日[たんじょうび]パーティーがあります“.',
      },
      {
        id: 'brq-n4-6b',
        questionDe: 'Was möchte die Person mitbringen?',
        choices: ['Einen Kuchen', 'Getränke', 'Blumen'],
        answer: 'Getränke',
        explanationDe: '„何[なに]か飲[の]み物[もの]を持[も]って行[い]こうと思[おも]っています“.',
      },
      {
        id: 'brq-n4-6c',
        questionDe: 'Warum meldet sie sich im Voraus?',
        choices: ['Weil sie vielleicht etwas zu spät kommt', 'Weil sie nicht kommen kann', 'Um nach der Adresse zu fragen'],
        answer: 'Weil sie vielleicht etwas zu spät kommt',
        explanationDe: '„少[すこ]し遅[おく]れるかもしれませんので、先[さき]に連絡[れんらく]しておきます“.',
      },
    ],
  },
];
