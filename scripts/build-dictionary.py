#!/usr/bin/env python3
"""
Build dictionary JSON files from raw vocabulary data.
Deduplicates across levels: higher levels exclude words already in lower levels.
Output goes to public/dicts/ as separate files per level.
"""

import json
import os
import re

RAW_DIR = os.path.join(os.path.dirname(__file__), 'raw-data')
OUT_DIR = os.path.join(os.path.dirname(__file__), '..', 'public', 'dicts')

LEVELS = [
    ('junior', 'zhongkao.json', '初中'),
    ('senior', 'gaokao.json', '高中'),
    ('cet4', 'cet4.json', '四级'),
    ('cet6', 'cet6.json', '六级'),
]


def clean_phonetic(usphone, ukphone):
    """Pick US phonetic, add slashes if missing."""
    phone = (usphone or ukphone or '').strip()
    if phone and not phone.startswith('/'):
        phone = '/' + phone + '/'
    return phone


def parse_trans(trans_list):
    """Parse translation list into Chinese definition string."""
    if not trans_list:
        return ''
    # Join all translations, clean up
    return '；'.join(t.strip() for t in trans_list if t.strip())


def convert_word(raw, level_key, level_label):
    """Convert a raw qwerty-learner word entry to our Word format."""
    word = raw.get('name', '').strip().lower()
    if not word or len(word) < 2:
        return None

    # Skip non-alphabetic entries
    if not re.match(r'^[a-z]', word):
        return None

    phonetic = clean_phonetic(raw.get('usphone', ''), raw.get('ukphone', ''))
    definition_cn = parse_trans(raw.get('trans', []))

    if not definition_cn:
        return None

    return {
        'word': word,
        'phonetic': phonetic,
        'definitionEn': '',
        'definitionCn': definition_cn,
        'examples': [],
        'collocations': [],
        'synonyms': [],
        'antonyms': [],
        'level': level_key,
        'levelLabel': level_label,
        'source': 'local',
        'createdAt': '2026-03-25T00:00:00.000Z',
    }


def main():
    os.makedirs(OUT_DIR, exist_ok=True)

    seen_words = set()
    all_words = []
    level_stats = {}

    # Load existing dictionary.json to include those words
    existing_path = os.path.join(os.path.dirname(__file__), '..', 'public', 'dictionary.json')
    if os.path.exists(existing_path):
        existing = json.load(open(existing_path, encoding='utf-8'))
        for w in existing:
            seen_words.add(w['word'].lower())
        print(f'Existing dictionary: {len(existing)} words (will be preserved)')

    for level_key, filename, level_label in LEVELS:
        filepath = os.path.join(RAW_DIR, filename)
        raw_data = json.load(open(filepath, encoding='utf-8'))

        level_words = []
        for raw in raw_data:
            converted = convert_word(raw, level_key, level_label)
            if not converted:
                continue

            word_lower = converted['word']
            if word_lower in seen_words:
                continue

            seen_words.add(word_lower)
            level_words.append(converted)

        # Sort alphabetically
        level_words.sort(key=lambda w: w['word'])

        # Write level file
        out_path = os.path.join(OUT_DIR, f'{level_key}.json')
        with open(out_path, 'w', encoding='utf-8') as f:
            json.dump(level_words, f, ensure_ascii=False, indent=None, separators=(',', ':'))

        level_stats[level_label] = len(level_words)
        all_words.extend(level_words)
        print(f'{level_label} ({level_key}): {len(level_words)} words (deduped from {len(raw_data)})')

    # Write a manifest
    manifest = {
        'levels': [
            {'key': key, 'label': label, 'file': f'{key}.json', 'count': level_stats[label]}
            for key, _, label in LEVELS
        ],
        'totalWords': len(all_words),
    }
    with open(os.path.join(OUT_DIR, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f'\nTotal new words: {len(all_words)}')
    print(f'Manifest written to public/dicts/manifest.json')


if __name__ == '__main__':
    main()
