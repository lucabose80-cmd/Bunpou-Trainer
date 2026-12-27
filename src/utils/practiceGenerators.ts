import { ListeningExercise } from '../data/listeningBank';
import { ReadingPassage } from '../data/readingBank';
import { JlptLevel } from '../types/grammar';
import {
  EXTRA_LISTENING_N4,
  EXTRA_LISTENING_N5,
  EXTRA_READING_N4,
  EXTRA_READING_N5,
  pick,
} from './practiceTemplates';

export function generateJapaneseListening(level: JlptLevel, seed: number): ListeningExercise {
  const s = Math.abs(seed);

  const extras = level === 'N5' ? EXTRA_LISTENING_N5 : EXTRA_LISTENING_N4;
  const mode = s % (3 + extras.length);
  if (mode >= 3) return { id: `gen-l-${level}-${s}`, level, ...extras[mode - 3](s) };

  if (level === 'N5') {
    if (mode === 0) {
      const days = [
        { jp: 'どようび', ruby: '土曜日[どようび]', de: 'Samstag' },
        { jp: 'にちようび', ruby: '日曜日[にちようび]', de: 'Sonntag' },
        { jp: 'げつようび', ruby: '月曜日[げつようび]', de: 'Montag' },
        { jp: 'きんようび', ruby: '金曜日[きんようび]', de: 'Freitag' },
      ];
      const places = [
        { jp: 'えきのまえ', ruby: '駅[えき]の前[まえ]', de: 'vor dem Bahnhof' },
        { jp: 'こうえん', ruby: '公園[こうえん]', de: 'im Park' },
        { jp: 'としょかん', ruby: '図書館[としょかん]', de: 'in der Bibliothek' },
        { jp: 'カフェ', ruby: 'カフェ', de: 'im Café' },
      ];
      const times = [
        { jp: 'にじ', ruby: '二時[にじ]', de: '14:00 Uhr' },
        { jp: 'さんじ', ruby: '三時[さんじ]', de: '15:00 Uhr' },
        { jp: 'よじはん', ruby: '四時半[よじはん]', de: '16:30 Uhr' },
        { jp: 'ごじ', ruby: '五時[ごじ]', de: '17:00 Uhr' },
      ];
      const d = pick(days, s, 1);
      const p = pick(places, s, 2);
      const t = pick(times, s, 3);
      const otherTimes = times.filter((x) => x.de !== t.de).slice(0, 2).map((x) => x.de);
      const choices = [t.de, ...otherTimes].sort();
      return {
        id: `gen-l-N5-${s}`,
        level: 'N5',
        titleDe: `Treffpunkt am ${d.de}`,
        situationDe: 'Zwei Freunde verabreden sich.',
        spokenJp: `${d.jp}に${p.jp}で、なんじにあいますか。${t.jp}にしましょう。わかりました、${t.jp}に${p.jp}で。`,
        transcriptRuby: `${d.ruby}に${p.ruby}で、何時[なんじ]に会[あ]いますか。${t.ruby}にしましょう。わかりました、${t.ruby}に${p.ruby}で。`,
        questionDe: 'Um wie viel Uhr treffen sie sich?',
        choices,
        answer: t.de,
        explanationDe: `Sie verabreden sich für ${t.ruby} (${t.de}) ${p.de}.`,
      };
    }

    if (mode === 1) {
      const drinks = [
        { jp: 'コーヒー', de: 'Kaffee', price: 300 },
        { jp: 'おちゃ', de: 'Tee', price: 200 },
        { jp: 'ジュース', de: 'Saft', price: 250 },
      ];
      const snacks = [
        { jp: 'パン', de: 'Brot', price: 150 },
        { jp: 'おにぎり', de: 'Onigiri', price: 120 },
        { jp: 'ケーキ', de: 'Kuchen', price: 400 },
      ];
      const dr = pick(drinks, s, 4);
      const sn = pick(snacks, s, 5);
      const total = dr.price + sn.price;
      const choices = [`${total} Yen`, `${total + 100} Yen`, `${Math.max(100, total - 100)} Yen`].sort();
      return {
        id: `gen-l-N5-${s}`,
        level: 'N5',
        titleDe: 'Einkauf & Preis',
        situationDe: 'An der Kasse im Laden.',
        spokenJp: `${dr.jp}が${dr.price}えんです。${sn.jp}が${sn.price}えんです。ぜんぶで${total}えんになります。`,
        transcriptRuby: `${dr.jp}が${dr.price}円[えん]です。${sn.jp}が${sn.price}円[えん]です。全部[ぜんぶ]で${total}円[えん]になります。`,
        questionDe: 'Wie viel kostet alles zusammen?',
        choices,
        answer: `${total} Yen`,
        explanationDe: `${dr.de} (${dr.price} Yen) + ${sn.de} (${sn.price} Yen) = ${total} Yen.`,
      };
    }

    const dirs = [
      { jp: 'みぎにまがって', ruby: '右[みぎ]に曲[ま]がって', de: 'Rechts abbiegen' },
      { jp: 'ひだりにまがって', ruby: '左[ひだり]に曲[ま]がって', de: 'Links abbiegen' },
      { jp: 'まっすぐいって', ruby: 'まっすぐ行[い]って', de: 'Geradeaus gehen' },
    ];
    const targets = [
      { jp: 'えき', ruby: '駅[えき]', toDe: 'zum Bahnhof' },
      { jp: 'びょういん', ruby: '病院[びょういん]', toDe: 'zur Klinik' },
      { jp: 'ぎんこう', ruby: '銀行[ぎんこう]', toDe: 'zur Bank' },
    ];
    const dir = pick(dirs, s, 6);
    const tgt = pick(targets, s, 7);
    const choices = dirs.map((x) => x.de);
    return {
      id: `gen-l-N5-${s}`,
      level: 'N5',
      titleDe: `Weg ${tgt.toDe}`,
      situationDe: 'Ein Passant erklärt den Weg.',
      spokenJp: `すみません、${tgt.jp}はどこですか。このみちを${dir.jp}ください。すぐそこにあります。`,
      transcriptRuby: `すみません、${tgt.ruby}はどこですか。この道[みち]を${dir.ruby}ください。すぐそこにあります。`,
      questionDe: 'Was soll die Person tun?',
      choices,
      answer: dir.de,
      explanationDe: `Im Text heißt es: 「${dir.ruby}ください」 (${dir.de}).`,
    };
  }

  // N4
  if (mode === 0) {
    const reasons = [
      { jp: 'かぜがつよいため', ruby: '風[かぜ]が強[つよ]いため', de: 'Wegen starkem Wind' },
      { jp: 'あめがつよいため', ruby: '雨[あめ]が強[つよ]いため', de: 'Wegen starkem Regen' },
      { jp: 'ゆきのせいで', ruby: '雪[ゆき]のせいで', de: 'Wegen Schnee' },
    ];
    const mins = [10, 15, 20, 30];
    const r = pick(reasons, s, 8);
    const m = pick(mins, s, 9);
    const choices = reasons.map((x) => x.de);
    return {
      id: `gen-l-N4-${s}`,
      level: 'N4',
      titleDe: 'Durchsage: Zugverspätung',
      situationDe: 'Lautsprecher-Durchsage am Bahnsteig.',
      spokenJp: `ただいま、${r.jp}、でんしゃは${m}ふんおくれております。お急ぎのかたは、バスをごりようください。`,
      transcriptRuby: `ただいま、${r.ruby}、電車[でんしゃ]は${m}分[ふん]遅[おく]れております。お急[いそ]ぎの方[かた]は、バスをご利[り]用[よう]ください。`,
      questionDe: 'Warum hat der Zug Verspätung?',
      choices,
      answer: r.de,
      explanationDe: `「${r.ruby}」 = ${r.de} (${m} Minuten Verspätung).`,
    };
  }

  if (mode === 1) {
    const items = [
      { jp: 'のみもの', ruby: '飲[の]み物[もの]', de: 'Ein Getränk' },
      { jp: 'サラダ', ruby: 'サラダ', de: 'Einen Salat' },
      { jp: 'デザート', ruby: 'デザート', de: 'Einen Nachtisch' },
    ];
    const it = pick(items, s, 10);
    const choices = items.map((x) => x.de);
    return {
      id: `gen-l-N4-${s}`,
      level: 'N4',
      titleDe: 'Einladung & Mitbringsel',
      situationDe: 'Telefonat vor einer Party.',
      spokenJp: `りょうりはぜんぶわたしがよういしますので、なにももってこなくてもいいですよ。もしよかったら、${it.jp}だけおねがいします。`,
      transcriptRuby: `料理[りょうり]は全部[ぜんぶ]私[わたし]が用意[ようい]しますので、何[なに]も持[も]って来[こ]なくてもいいですよ。もしよかったら、${it.ruby}だけお願[ねが]いします。`,
      questionDe: 'Was soll der Gast wenn möglich mitbringen?',
      choices,
      answer: it.de,
      explanationDe: `「${it.ruby}だけお願[ねが]いします」 = bitte nur ${it.de.charAt(0).toLowerCase()}${it.de.slice(1)}.`,
    };
  }

  const shifts = [
    { jp: 'いちじからごじまで', ruby: '一時[いちじ]から五時[ごじ]まで', de: '4 Stunden (13–17 Uhr)' },
    { jp: 'にじからろくじまで', ruby: '二時[にじ]から六時[ろくじ]まで', de: '4 Stunden (14–18 Uhr)' },
    { jp: 'くじからいちじまで', ruby: '九時[くじ]から一時[いちじ]まで', de: '4 Stunden (9–13 Uhr)' },
  ];
  const sh = pick(shifts, s, 11);
  const choices = shifts.map((x) => x.de);
  return {
    id: `gen-l-N4-${s}`,
    level: 'N4',
    titleDe: 'Schicht im Nebenjob',
    situationDe: 'Der Chef fragt nach einer Vertretung.',
    spokenJp: `どようび、たなかさんがやすむので、かわりにはたらいてもらえませんか。じかんは${sh.jp}です。`,
    transcriptRuby: `土曜日[どようび]、田中[たなか]さんが休[やす]むので、代[か]わりに働[はたら]いてもらえませんか。時間[じかん]は${sh.ruby}です。`,
    questionDe: 'Wann ist die Schicht am Samstag?',
    choices,
    answer: sh.de,
    explanationDe: `「${sh.ruby}」 entspricht ${sh.de}.`,
  };
}

export function generateJapaneseReading(level: JlptLevel, seed: number): ReadingPassage {
  const s = Math.abs(seed);
  const extras = level === 'N5' ? EXTRA_READING_N5 : EXTRA_READING_N4;
  const mode = s % (1 + extras.length);
  if (mode > 0) return { id: `gen-r-${level}-${s}`, level, ...extras[mode - 1](s) };

  if (level === 'N5') {
    const wakes = [
      { jp: '六時[ろくじ]', de: '6 Uhr' },
      { jp: '七時[しちじ]', de: '7 Uhr' },
      { jp: '八時[はちじ]', de: '8 Uhr' },
    ];
    const drinks = [
      { jp: 'コーヒー', de: 'Kaffee' },
      { jp: 'お茶[ちゃ]', de: 'Tee' },
      { jp: '牛乳[ぎゅうにゅう]', de: 'Milch' },
    ];
    const vehicles = [
      { jp: '電車[でんしゃ]', de: 'Mit dem Zug' },
      { jp: 'バス', de: 'Mit dem Bus' },
      { jp: '自転車[じてんしゃ]', de: 'Mit dem Fahrrad' },
    ];
    const w = pick(wakes, s, 12);
    const d = pick(drinks, s, 13);
    const v = pick(vehicles, s, 14);
    return {
      id: `gen-r-N5-${s}`,
      level: 'N5',
      title: `朝[あさ]の習慣[しゅうかん] #${(s % 99) + 1}`,
      genreDe: 'Neu generiert · Alltag',
      textJp: `わたしは毎朝[まいあさ]${w.jp}に起[お]きます。朝[あさ]ごはんにパンを食[た]べて、${d.jp}を飲[の]みます。それから${v.jp}で学校[がっこう]へ行[い]きます。`,
      summaryDe: 'Ein kurzer, neu generierter Morgenablauf.',
      glossary: [
        { jp: '毎朝', reading: 'まいあさ', de: 'jeden Morgen' },
        { jp: '起きます', reading: 'おきます', de: 'aufstehen' },
        { jp: 'それから', reading: 'それから', de: 'danach' },
      ],
      questions: [
        {
          id: `grq-a-${s}`,
          questionDe: 'Um wie viel Uhr steht die Person auf?',
          choices: wakes.map((x) => x.de),
          answer: w.de,
          explanationDe: `Im Text steht: 「${w.jp}に起[お]きます」 (${w.de}).`,
        },
        {
          id: `grq-b-${s}`,
          questionDe: 'Was trinkt sie zum Frühstück?',
          choices: drinks.map((x) => x.de),
          answer: d.de,
          explanationDe: `„${d.jp}を飲[の]みます“ = trinkt ${d.de}.`,
        },
        {
          id: `grq-c-${s}`,
          questionDe: 'Wie fährt sie zur Schule?',
          choices: vehicles.map((x) => x.de),
          answer: v.de,
          explanationDe: `„${v.jp}で学校[がっこう]へ行[い]きます“ = ${v.de}.`,
        },
      ],
    };
  }

  // N4
  const cities = [
    { jp: '京都[きょうと]', de: 'Kyoto' },
    { jp: '大阪[おおさか]', de: 'Osaka' },
    { jp: '奈良[なら]', de: 'Nara' },
  ];
  const plans = [
    { jp: '古[ふる]いお寺[てら]を見[み]る', de: 'Alte Tempel ansehen' },
    { jp: 'おいしい料理[りょうり]を食[た]べる', de: 'Leckeres Essen probieren' },
    { jp: '写真[しゃしん]をたくさん撮[と]る', de: 'Viele Fotos machen' },
  ];
  const whens = [
    { jp: '来週[らいしゅう]', de: 'Nächste Woche' },
    { jp: '来月[らいげつ]', de: 'Nächsten Monat' },
    { jp: '夏休[なつやす]みに', de: 'In den Sommerferien' },
  ];
  const c = pick(cities, s, 15);
  const pl = pick(plans, s, 16);
  const wh = pick(whens, s, 17);
  return {
    id: `gen-r-N4-${s}`,
    level: 'N4',
    title: `旅行[りょこう]の計画[けいかく] #${(s % 99) + 1}`,
    genreDe: 'Neu generiert · Reise',
    textJp: `${wh.jp}友[とも]だちと${c.jp}へ旅行[りょこう]するつもりです。もうホテルを予約[よやく]したので、安心[あんしん]しています。${c.jp}で${pl.jp}予定[よてい]です。`,
    summaryDe: 'Neu generierte Reiseplanung mit N4-Grammatik.',
    glossary: [
      { jp: '〜つもりです', reading: 'つもりです', de: 'ich habe vor, …' },
      { jp: '予約する', reading: 'よやくする', de: 'reservieren' },
      { jp: '予定', reading: 'よてい', de: 'Plan' },
    ],
    questions: [
      {
        id: `grq4-a-${s}`,
        questionDe: 'Wohin geht die Reise?',
        choices: cities.map((x) => x.de),
        answer: c.de,
        explanationDe: `„${c.jp}へ旅行[りょこう]するつもりです“ (${c.de}).`,
      },
      {
        id: `grq4-b-${s}`,
        questionDe: 'Wann soll die Reise stattfinden?',
        choices: whens.map((x) => x.de),
        answer: wh.de,
        explanationDe: `„${wh.jp}“ = ${wh.de}.`,
      },
      {
        id: `grq4-c-${s}`,
        questionDe: 'Was ist dort geplant?',
        choices: plans.map((x) => x.de),
        answer: pl.de,
        explanationDe: `„${pl.jp}予定[よてい]です“ = ${pl.de}.`,
      },
    ],
  };
}
