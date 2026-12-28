import { Pick } from './generatorTools';
import { VerbForm, verbForm } from './verbForms';

/** Everyday actions that can stand in any generated sentence of a fitting template. */
export interface Activity {
  /** Object with its particle. */
  object: string;
  verb: string;
  de: string;
  /** Where one usually does it; missing if the object is already a place. */
  place?: string;
  /** A skill one can have or not have. */
  skill?: boolean;
  /** A favour one can do for somebody else. */
  favour?: boolean;
  /** Something one may have done once or never. */
  experience?: boolean;
  /** Possible while listening to music. */
  aside?: boolean;
}

export const N5_ACTIVITIES: Activity[] = [
  { object: '本[ほん]を', verb: '読[よ]む', de: 'ein Buch lesen', place: '図書館[としょかん]' },
  { object: '音楽[おんがく]を', verb: '聞[き]く', de: 'Musik hören', place: '部屋[へや]' },
  { object: '映画[えいが]を', verb: '見[み]る', de: 'einen Film sehen', place: '家[いえ]' },
  { object: '日本語[にほんご]を', verb: '勉強[べんきょう]する', de: 'Japanisch lernen', place: '学校[がっこう]', aside: true },
  { object: '手紙[てがみ]を', verb: '書[か]く', de: 'einen Brief schreiben', place: '部屋[へや]', favour: true, aside: true },
  { object: '写真[しゃしん]を', verb: '撮[と]る', de: 'ein Foto machen', place: '公園[こうえん]', favour: true },
  { object: 'コーヒーを', verb: '飲[の]む', de: 'Kaffee trinken', place: '喫茶店[きっさてん]' },
  { object: 'ケーキを', verb: '作[つく]る', de: 'einen Kuchen machen', place: '台所[だいどころ]', skill: true, favour: true, experience: true, aside: true },
  { object: 'カレーを', verb: '作[つく]る', de: 'Curry kochen', place: '台所[だいどころ]', skill: true, favour: true, experience: true, aside: true },
  { object: '野菜[やさい]を', verb: '買[か]う', de: 'Gemüse kaufen', place: 'スーパー', favour: true },
  { object: '花[はな]を', verb: '買[か]う', de: 'Blumen kaufen', place: '花屋[はなや]', favour: true },
  { object: '部屋[へや]を', verb: '掃除[そうじ]する', de: 'das Zimmer putzen', favour: true, aside: true },
  { object: 'テニスを', verb: 'する', de: 'Tennis spielen', place: '学校[がっこう]', skill: true, experience: true },
  { object: '歌[うた]を', verb: '歌[うた]う', de: 'ein Lied singen', place: '教室[きょうしつ]' },
  { object: 'ギターを', verb: '弾[ひ]く', de: 'Gitarre spielen', place: '部屋[へや]', skill: true, experience: true },
  { object: '新聞[しんぶん]を', verb: '読[よ]む', de: 'die Zeitung lesen', place: '喫茶店[きっさてん]' },
  { object: '車[くるま]を', verb: '運転[うんてん]する', de: 'Auto fahren', skill: true, experience: true },
  { object: '漢字[かんじ]を', verb: '覚[おぼ]える', de: 'Kanji lernen', place: '図書館[としょかん]' },
  { object: '絵[え]を', verb: 'かく', de: 'ein Bild malen', place: '公園[こうえん]', aside: true },
  { object: '靴[くつ]を', verb: '洗[あら]う', de: 'Schuhe waschen', favour: true, aside: true },
  { object: '昼[ひる]ごはんを', verb: '食[た]べる', de: 'zu Mittag essen', place: 'レストラン' },
  { object: '宿題[しゅくだい]を', verb: 'する', de: 'Hausaufgaben machen', place: '部屋[へや]', aside: true },
];

export const N4_ACTIVITIES: Activity[] = [
  { object: '荷物[にもつ]を', verb: '運[はこ]ぶ', de: 'Gepäck tragen', favour: true },
  { object: 'ホテルを', verb: '予約[よやく]する', de: 'ein Hotel reservieren', favour: true },
  { object: '部屋[へや]を', verb: '片付[かたづ]ける', de: 'das Zimmer aufräumen', favour: true, aside: true },
  { object: '書類[しょるい]を', verb: 'コピーする', de: 'Unterlagen kopieren', place: '会社[かいしゃ]', favour: true },
  { object: '自転車[じてんしゃ]を', verb: '直[なお]す', de: 'ein Fahrrad reparieren', favour: true, skill: true, experience: true },
  { object: 'ピアノを', verb: '練習[れんしゅう]する', de: 'Klavier üben', place: '教室[きょうしつ]' },
  { object: 'レポートを', verb: '書[か]く', de: 'einen Bericht schreiben', place: '図書館[としょかん]', aside: true },
  { object: '荷物[にもつ]を', verb: '送[おく]る', de: 'ein Paket schicken', place: '郵便局[ゆうびんきょく]', favour: true },
  { object: '着物[きもの]を', verb: '着[き]る', de: 'einen Kimono tragen', experience: true },
  { object: '国[くに]の料理[りょうり]を', verb: '作[つく]る', de: 'ein Gericht aus der Heimat kochen', favour: true, skill: true, experience: true, aside: true },
  { object: '言葉[ことば]の意味[いみ]を', verb: '調[しら]べる', de: 'die Bedeutung eines Wortes nachschlagen', place: '図書館[としょかん]', favour: true },
  { object: '花[はな]を', verb: '植[う]える', de: 'Blumen pflanzen', place: '庭[にわ]', favour: true },
  { object: '引[ひ]っ越[こ]しの準備[じゅんび]を', verb: 'する', de: 'den Umzug vorbereiten', aside: true },
  { object: '英語[えいご]の歌[うた]を', verb: '歌[うた]う', de: 'ein englisches Lied singen', skill: true, experience: true },
  { object: '小説[しょうせつ]を', verb: '読[よ]む', de: 'einen Roman lesen', place: '部屋[へや]' },
  { object: '友達[ともだち]の写真[しゃしん]を', verb: '撮[と]る', de: 'Freunde fotografieren', place: '公園[こうえん]' },
  { object: '魚[さかな]を', verb: '焼[や]く', de: 'Fisch braten', place: '台所[だいどころ]', favour: true, aside: true },
  { object: '部屋[へや]のかぎを', verb: '借[か]りる', de: 'den Zimmerschlüssel ausleihen' },
];

export const does = (a: Activity, form: VerbForm) => a.object + verbForm(a.verb, form);

/** Two activities that differ in object and verb. */
export function pair(p: Pick, from: Activity[]): [Activity, Activity] {
  const [a, ...rest] = p.some(from, from.length);
  return [a, rest.find((b) => b.object !== a.object && b.verb !== a.verb)!];
}
