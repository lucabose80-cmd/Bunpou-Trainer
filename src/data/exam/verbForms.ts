import { rubyToKana, stripRuby } from '../../utils/rubyParser';

/** Conjugation in ruby notation, for the verbs used in generated exam questions. */
export type VerbForm =
  | 'dict' | 'stem' | 'te' | 'ta' | 'nai' | 'masu' | 'mashita' | 'mashou'
  | 'potential' | 'volitional' | 'passive' | 'causativeTe' | 'nakereba' | 'nakute' | 'tara' | 'tari' | 'tai';

const GODAN: Record<string, [a: string, i: string, te: string, e: string, o: string]> = {
  う: ['わ', 'い', 'って', 'え', 'お'],
  く: ['か', 'き', 'いて', 'け', 'こ'],
  ぐ: ['が', 'ぎ', 'いで', 'げ', 'ご'],
  す: ['さ', 'し', 'して', 'せ', 'そ'],
  つ: ['た', 'ち', 'って', 'て', 'と'],
  ぬ: ['な', 'に', 'んで', 'ね', 'の'],
  ぶ: ['ば', 'び', 'んで', 'べ', 'ぼ'],
  む: ['ま', 'み', 'んで', 'め', 'も'],
  る: ['ら', 'り', 'って', 'れ', 'ろ'],
};
/** Verbs on -iru/-eru that are conjugated like 取る. */
const GODAN_RU = /^(帰|走|入|切|知|要|座|乗|作|撮|曲|取|触|始ま|閉ま|止ま|送|降|分か|かぶ|頑張|な|あ|治|や)る$/;

export function verbForm(ruby: string, form: VerbForm): string {
  const plain = stripRuby(ruby);
  let nai: string;
  let stem: string;
  let te: string;
  /** Potential, passive, causative (て-form) and volitional. */
  let others: [string, string, string, string];
  if (plain === '来る') {
    stem = '来[き]';
    nai = '来[こ]ない';
    te = '来[き]て';
    others = ['来[こ]られる', '来[こ]られる', '来[こ]させて', '来[こ]よう'];
  } else if (plain.endsWith('する')) {
    const noun = ruby.slice(0, -2);
    stem = `${noun}し`;
    nai = `${noun}しない`;
    te = `${noun}して`;
    others = [`${noun}できる`, `${noun}される`, `${noun}させて`, `${noun}しよう`];
  } else {
    const cut = ruby.slice(0, -1);
    const kana = rubyToKana(ruby);
    const ichidan = plain.endsWith('る') && !GODAN_RU.test(plain) && /[いきしちにひみりぎじびえけせてねへめれげぜでべ]る$/.test(kana);
    const [a, i, godanTe, e, o] = GODAN[plain.slice(-1)];
    stem = ichidan ? cut : cut + i;
    nai = `${ichidan ? cut : cut + a}ない`;
    te = ichidan ? `${cut}て` : plain === '行く' ? `${cut}って` : cut + godanTe;
    others = ichidan
      ? [`${cut}られる`, `${cut}られる`, `${cut}させて`, `${cut}よう`]
      : [`${cut}${e}る`, `${cut}${a}れる`, `${cut}${a}せて`, `${cut}${o}う`];
  }
  const past = te.replace(/て$/, 'た').replace(/で$/, 'だ');
  const forms: Record<VerbForm, string> = {
    dict: ruby,
    stem,
    te,
    ta: past,
    nai,
    masu: `${stem}ます`,
    mashita: `${stem}ました`,
    mashou: `${stem}ましょう`,
    potential: others[0],
    volitional: others[3],
    passive: others[1],
    causativeTe: others[2],
    nakereba: `${nai.slice(0, -1)}ければ`,
    nakute: `${nai.slice(0, -1)}くて`,
    tara: `${past}ら`,
    tari: `${past}り`,
    tai: `${stem}たい`,
  };
  return forms[form];
}
