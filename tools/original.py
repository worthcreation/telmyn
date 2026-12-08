# Adds every bank verse that data/original.json lacks: the Greek or Hebrew words in order, with how each reads in
# the verse, its dictionary form and meaning, plain grammar, its Strong's number and whether it is a key word.
#   python3 tools/original.py            (then python3 tools/lexicon.py for the word pages and the Hebrew behind Greek)
# Source: STEPBible.org TAGNT and TAHOT (Tyndale House Cambridge), CC BY 4.0, cloned into .lexsrc/ by lexicon.py.
# Greek follows the Textus Receptus (the NKJV New Testament base); Hebrew follows the Leningrad text, with the read
# (qere) form where the written form differs. Verses already in original.json are left as they are.
import glob, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import lexicon  # noqa: E402  (fetch() and the source paths)

TAGGED = os.path.join(lexicon.SB, 'Translators Amalgamated OT+NT')
BOOKS = {  # Bible book name -> STEPBible code
    'Genesis': 'Gen', 'Exodus': 'Exo', 'Leviticus': 'Lev', 'Numbers': 'Num', 'Deuteronomy': 'Deu', 'Joshua': 'Jos',
    'Judges': 'Jdg', 'Ruth': 'Rut', '1 Samuel': '1Sa', '2 Samuel': '2Sa', '1 Kings': '1Ki', '2 Kings': '2Ki',
    '1 Chronicles': '1Ch', '2 Chronicles': '2Ch', 'Ezra': 'Ezr', 'Nehemiah': 'Neh', 'Esther': 'Est', 'Job': 'Job',
    'Psalm': 'Psa', 'Psalms': 'Psa', 'Proverbs': 'Pro', 'Ecclesiastes': 'Ecc', 'Song of Solomon': 'Sng', 'Isaiah': 'Isa',
    'Jeremiah': 'Jer', 'Lamentations': 'Lam', 'Ezekiel': 'Ezk', 'Daniel': 'Dan', 'Hosea': 'Hos', 'Joel': 'Jol',
    'Amos': 'Amo', 'Obadiah': 'Oba', 'Jonah': 'Jon', 'Micah': 'Mic', 'Nahum': 'Nam', 'Habakkuk': 'Hab',
    'Zephaniah': 'Zep', 'Haggai': 'Hag', 'Zechariah': 'Zec', 'Malachi': 'Mal',
    'Matthew': 'Mat', 'Mark': 'Mrk', 'Luke': 'Luk', 'John': 'Jhn', 'Acts': 'Act', 'Romans': 'Rom',
    '1 Corinthians': '1Co', '2 Corinthians': '2Co', 'Galatians': 'Gal', 'Ephesians': 'Eph', 'Philippians': 'Php',
    'Colossians': 'Col', '1 Thessalonians': '1Th', '2 Thessalonians': '2Th', '1 Timothy': '1Ti', '2 Timothy': '2Ti',
    'Titus': 'Tit', 'Philemon': 'Phm', 'Hebrews': 'Heb', 'James': 'Jas', '1 Peter': '1Pe', '2 Peter': '2Pe',
    '1 John': '1Jn', '2 John': '2Jn', '3 John': '3Jn', 'Jude': 'Jud', 'Revelation': 'Rev'}

# Greek grammar (Robinson codes as TAGNT writes them).
G_POS = {'N': 'noun', 'A': 'adjective', 'T': 'article', 'P': 'personal pronoun', 'R': 'relative pronoun',
         'D': 'demonstrative pronoun', 'X': 'indefinite pronoun', 'I': 'interrogative pronoun', 'Q': 'correlative pronoun',
         'F': 'reflexive pronoun', 'C': 'reciprocal pronoun', 'S': 'possessive pronoun', 'K': 'correlative pronoun'}
G_WORD = {'CONJ': 'conjunction', 'PREP': 'preposition', 'ADV': 'adverb', 'COND': 'cond', 'PRT': 'particle',
          'PRT-N': 'negative particle', 'PRT-I': 'interrogative particle', 'INJ': 'interjection', 'ARAM': 'Aramaic word',
          'HEB': 'Hebrew word'}
CASE = {'N': 'nominative', 'G': 'genitive', 'D': 'dative', 'A': 'accusative', 'V': 'vocative'}
NUM = {'S': 'singular', 'P': 'plural'}
GEN = {'M': 'masculine', 'F': 'feminine', 'N': 'neuter'}
PERSON = {'1': '1st person', '2': '2nd person', '3': '3rd person'}
TENSE = {'P': 'present', 'I': 'imperfect', 'F': 'future', 'A': 'aorist', 'R': 'perfect', 'L': 'pluperfect'}
VOICE = {'A': 'active', 'M': 'middle', 'P': 'passive', 'E': 'middle or passive', 'D': 'middle', 'O': 'passive',
         'N': 'middle or passive', 'Q': 'impersonal active', 'X': 'no voice'}
MOOD = {'I': 'indicative', 'S': 'subjunctive', 'O': 'optative', 'M': 'imperative', 'N': 'infinitive', 'P': 'participle'}


def cng(s):
    return [x for x in (CASE.get(s[:1]), NUM.get(s[1:2]), GEN.get(s[2:3])) if x]


def greek_gram(code):
    if code in G_WORD: return G_WORD[code]
    parts = code.split('-')
    if parts[0] in G_WORD and len(parts) == 1: return G_WORD[parts[0]]
    if '-'.join(parts[:2]) in G_WORD: return G_WORD['-'.join(parts[:2])]
    if parts[0] == 'V':
        m = re.match(r'^2?([PIFARL])([AMPEDONQX])([ISOMNP])$', parts[1]) if len(parts) > 1 else None
        out = ['verb'] + ([TENSE[m.group(1)], VOICE[m.group(2)], MOOD[m.group(3)]] if m else [])
        rest = parts[2] if len(parts) > 2 else ''
        if re.match(r'^[123][SP]$', rest): out += [PERSON[rest[0]], NUM[rest[1]]]
        elif rest: out += cng(rest)
        return ', '.join(out)
    if parts[0] in G_POS:
        out = [G_POS[parts[0]]]
        rest = parts[1] if len(parts) > 1 else ''
        if rest[:1] in PERSON: out.append(PERSON[rest[0]]); rest = rest[1:]
        return ', '.join(out + cng(rest))
    return re.sub(r'\s*\+\s*', ' + ', code.split('=')[0].lower())


# Hebrew grammar (Open Scriptures Hebrew Bible morphology, as TAHOT writes it).
STEM = {'q': 'Qal', 'N': 'Niphal', 'p': 'Piel', 'P': 'Pual', 'h': 'Hiphil', 'H': 'Hophal', 't': 'Hithpael', 'o': 'Polel',
        'O': 'Polal', 'r': 'Hithpolel', 'm': 'Poel', 'M': 'Poal', 'k': 'Palel', 'K': 'Pulal', 'Q': 'Qal passive',
        'l': 'Pilpel', 'L': 'Polpal', 'f': 'Hithpalpel', 'D': 'Nithpael', 'j': 'Pealal', 'i': 'Pilel', 'u': 'Hothpaal',
        'c': 'Tiphil', 'v': 'Hishtaphel', 'w': 'Nithpalel', 'y': 'Nithpoel', 'z': 'Hithpoel'}
CONJ = {'p': 'perfect', 'q': 'perfect with vav', 'i': 'imperfect', 'w': 'imperfect with vav', 'h': 'cohortative',
        'j': 'jussive', 'v': 'imperative', 'r': 'active participle', 's': 'passive participle', 'a': 'infinitive absolute',
        'c': 'infinitive construct'}
HGEN = {'m': 'masculine', 'f': 'feminine', 'b': 'both genders', 'c': 'common'}
HNUM = {'s': 'singular', 'p': 'plural', 'd': 'dual'}
STATE = {'a': 'absolute', 'c': 'construct', 'd': 'determined'}
H_WORD = {'R': 'preposition', 'C': 'conjunction', 'D': 'adverb', 'T': 'particle', 'P': 'pronoun', 'S': 'suffix'}


def gns(s):
    return [x for x in (HGEN.get(s[:1]), HNUM.get(s[1:2]), STATE.get(s[2:3])) if x]


def hebrew_gram(code):
    if not code: return ''
    p = code[0]
    if p == 'V':
        out = ['verb', STEM.get(code[1:2], ''), CONJ.get(code[2:3], '')]
        rest = code[3:]
        if rest[:1] in PERSON: out.append(PERSON[rest[0]]); rest = rest[1:]
        return ', '.join([x for x in out if x] + gns(rest))
    if p == 'N':
        if code[1:2] == 'p': return 'proper noun'
        return ', '.join(['noun'] + gns(code[2:]))
    if p == 'A':
        return ', '.join(['adjective'] + gns(code[2:]))
    return H_WORD.get(p, p)


KEY = {'noun', 'verb', 'adjective', 'adverb', 'proper noun'}
PUNCT = re.compile(r'[,.;·:!?\u0387\u037e]+')


def tidy_en(t):
    t = re.sub(r'[\[\]<>/]', '', t).replace('  ', ' ')
    return PUNCT.sub('', t).strip()


def greek(lines, v):
    out = []
    for c in lines:
        w, t = re.match(r'^(.*?) \((.*?)\)', c[1]).groups()
        s, code = c[3].split('=', 1)
        lemma, g = (c[4].split('=', 1) + [''])[:2]
        gram = greek_gram(code)
        out.append({'v': v, 'w': PUNCT.sub('', w).strip(), 't': PUNCT.sub('', t).strip(), 'en': tidy_en(c[2]),
                    'faint': bool(re.fullmatch(r'<[^>]*>', c[2].strip())), 'lemma': lemma, 'g': g, 'gram': gram,
                    'key': gram.split(',')[0] in KEY, 's': s})
    return out


def hebrew(lines, v):
    out = []
    for c in lines:
        strongs, morph, parts = c[4].split('/'), c[5][1:].split('/'), c[11].split('\\')[0].split('/')
        main = next((k for k, x in enumerate(strongs) if x.startswith('{')), len(strongs) - 1)
        code = morph[main] if main < len(morph) else morph[-1]
        part = parts[main] if main < len(parts) else parts[-1]
        bits = part.strip('{}').split('=')
        s = re.sub(r'[A-Z]$', '', bits[0])
        gram = hebrew_gram(code)
        out.append({'v': v, 'w': re.sub('[/\\\\\u05c3\u05be]', '', c[1]),
                    't': re.sub(r"[./\-]", '', c[2].split('\\')[0]).lower(), 'en': tidy_en(c[3]),
                    'faint': bool(re.fullmatch(r'<[^>]*>', c[3].strip())), 'lemma': bits[1] if len(bits) > 1 else '',
                    'g': (bits[2] if len(bits) > 2 else '').split('»')[0], 'gram': gram,
                    'key': gram.split(',')[0] in KEY, 's': s})
    return out


def load():
    rows = {}
    for p in glob.glob(os.path.join(TAGGED, 'TA*')):
        hebrew_file = 'TAHOT' in os.path.basename(p)
        for line in open(p, encoding='utf8'):
            m = re.match(r'^([1-3A-Z][A-Za-z0-9]{2})\.(\d+)\.(\d+)(?:\([^)]*\))?#\d+=([^\t]+)\t', line)
            if not m: continue
            kind = m.group(4)
            if hebrew_file and kind[:1] not in 'LQ': continue
            if not hebrew_file and 'k' not in re.sub(r'\([^)]*\)', '', kind).lower(): continue   # in the Textus Receptus (K or k outside brackets)
            key = (m.group(1), int(m.group(2)), int(m.group(3)))
            rows.setdefault(key, ('hebrew' if hebrew_file else 'greek', []))[1].append(line.rstrip('\n').split('\t'))
    return rows


def build(ref, rows):
    m = re.match(r'^(.+?) (\d+):(\d+)(?:-(\d+))?$', ref)
    book, ch, a, b = BOOKS[m.group(1)], int(m.group(2)), int(m.group(3)), int(m.group(4) or m.group(3))
    words, lang = [], None
    for v in range(a, b + 1):
        if (book, ch, v) not in rows: raise SystemExit(f'{ref}: no words for {book}.{ch}.{v}')
        lang, lines = rows[(book, ch, v)]
        words += hebrew(lines, v) if lang == 'hebrew' else greek(lines, v)
    return {'lang': lang, 'words': words}


def main(check=False):
    lexicon.fetch()
    rows = load()
    path = os.path.join(ROOT, 'data', 'original.json')
    orig = json.load(open(path, encoding='utf8'))
    bank = subprocess.run(['node', '-e', "import('./js/verses.js').then(m => console.log(JSON.stringify(m.BANK.flat())))"],
                          cwd=ROOT, capture_output=True, text=True, check=True).stdout
    if check:   # rebuild the verses already there and report any field that differs
        bad = 0
        for ref, v in orig['verses'].items():
            new = build(ref, rows)
            for k, (x, y) in enumerate(zip(v['words'], new['words'])):
                for f in ('w', 't', 'en', 'faint', 'lemma', 'g', 'gram', 'key', 's'):
                    if x.get(f) != y.get(f): bad += 1; print(ref, k, f, repr(x.get(f)), repr(y.get(f)))
            if len(v['words']) != len(new['words']): bad += 1; print(ref, 'count', len(v['words']), len(new['words']))
        print(f'{bad} differences'); return
    added = 0
    for ref in json.loads(bank):
        if ref in orig['verses']: continue
        orig['verses'][ref] = build(ref, rows); added += 1
    json.dump(orig, open(path, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{added} verses added; {len(orig["verses"])} in all')


if __name__ == '__main__':
    main(check='--check' in sys.argv)
