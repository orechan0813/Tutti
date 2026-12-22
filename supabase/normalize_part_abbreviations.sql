-- パート表記を既知の別名だけ略称へ正規化する。
-- 1) 「確認用 SELECT」全体を先に実行し、SUMMARY と DETAIL を確認する。
-- 2) 問題なければ「本反映 UPDATE」全体を別途実行する。
-- 未知の自由入力、NULL、空文字は変更しない。UPDATE は単一SQL文で原子的に実行される。

-- ============================================================
-- 確認用 SELECT（読み取りのみ）
-- ============================================================
WITH
alias_values(alias, abbreviation) AS (
  VALUES
    ('Picc', 'Picc'), ('ピッコロ', 'Picc'), ('piccolo', 'Picc'),
    ('Fl', 'Fl'), ('フルート', 'Fl'), ('flute', 'Fl'),
    ('Ob', 'Ob'), ('オーボエ', 'Ob'), ('oboe', 'Ob'),
    ('EH', 'EH'), ('イングリッシュホルン', 'EH'), ('english horn', 'EH'), ('cor anglais', 'EH'),
    ('Fg', 'Fg'), ('バスーン / ファゴット', 'Fg'), ('バスーン', 'Fg'), ('ファゴット', 'Fg'), ('bassoon', 'Fg'), ('fagott', 'Fg'), ('basson', 'Fg'),
    ('Cl', 'Cl'), ('クラリネット', 'Cl'), ('clarinet', 'Cl'),
    ('B.Cl', 'B.Cl'), ('バスクラリネット', 'B.Cl'), ('bass clarinet', 'B.Cl'), ('bass clar', 'B.Cl'),
    ('A.Sax', 'A.Sax'), ('アルトサックス', 'A.Sax'), ('alto sax', 'A.Sax'), ('alto saxophone', 'A.Sax'),
    ('T.Sax', 'T.Sax'), ('テナーサックス', 'T.Sax'), ('tenor sax', 'T.Sax'), ('tenor saxophone', 'T.Sax'),
    ('B.Sax', 'B.Sax'), ('バリトンサックス', 'B.Sax'), ('baritone sax', 'B.Sax'), ('baritone saxophone', 'B.Sax'),
    ('S.Sax', 'S.Sax'), ('ソプラノサックス', 'S.Sax'), ('soprano sax', 'S.Sax'), ('soprano saxophone', 'S.Sax'),
    ('Tp', 'Tp'), ('トランペット', 'Tp'), ('trumpet', 'Tp'),
    ('Cor', 'Cor'), ('コルネット', 'Cor'), ('cornet', 'Cor'),
    ('Flg', 'Flg'), ('フリューゲルホルン', 'Flg'), ('flugelhorn', 'Flg'),
    ('Hr', 'Hr'), ('ホルン', 'Hr'), ('french horn', 'Hr'), ('horn', 'Hr'),
    ('Tb', 'Tb'), ('トロンボーン', 'Tb'), ('trombone', 'Tb'),
    ('B.Tb', 'B.Tb'), ('バストロンボーン', 'B.Tb'), ('bass trombone', 'B.Tb'),
    ('Euph', 'Euph'), ('ユーフォニアム', 'Euph'), ('euphonium', 'Euph'),
    ('Tub', 'Tub'), ('チューバ', 'Tub'), ('tuba', 'Tub'),
    ('Vn', 'Vn'), ('ヴァイオリン', 'Vn'), ('バイオリン', 'Vn'), ('violin', 'Vn'),
    ('1stVn', '1stVn'), ('第1ヴァイオリン', '1stVn'), ('第1バイオリン', '1stVn'), ('1st violin', '1stVn'), ('first violin', '1stVn'),
    ('2ndVn', '2ndVn'), ('第2ヴァイオリン', '2ndVn'), ('第2バイオリン', '2ndVn'), ('2nd violin', '2ndVn'), ('second violin', '2ndVn'),
    ('Va', 'Va'), ('ヴィオラ', 'Va'), ('ビオラ', 'Va'), ('viola', 'Va'),
    ('Vc', 'Vc'), ('チェロ', 'Vc'), ('cello', 'Vc'),
    ('Cb', 'Cb'), ('コントラバス / ストリングベース', 'Cb'), ('コントラバス', 'Cb'), ('ストリングベース', 'Cb'), ('double bass', 'Cb'), ('contrabass', 'Cb'), ('string bass', 'Cb'),
    ('Hp', 'Hp'), ('ハープ', 'Hp'), ('harp', 'Hp'),
    ('A.Gt', 'A.Gt'), ('アコースティックギター', 'A.Gt'), ('acoustic guitar', 'A.Gt'),
    ('C.Gt', 'C.Gt'), ('クラシックギター', 'C.Gt'), ('classical guitar', 'C.Gt'),
    ('Mand', 'Mand'), ('マンドリン', 'Mand'), ('mandolin', 'Mand'),
    ('Uk', 'Uk'), ('ウクレレ', 'Uk'), ('ukulele', 'Uk'),
    ('E.Gt', 'E.Gt'), ('エレキギター', 'E.Gt'), ('electric guitar', 'E.Gt'), ('e-guitar', 'E.Gt'),
    ('E.Ba', 'E.Ba'), ('エレキベース', 'E.Ba'), ('electric bass', 'E.Ba'), ('bass guitar', 'E.Ba'), ('e-bass', 'E.Ba'),
    ('Perc', 'Perc'), ('パーカッション', 'Perc'), ('percussion', 'Perc'),
    ('Timp', 'Timp'), ('ティンパニ', 'Timp'), ('timpani', 'Timp'),
    ('Dr', 'Dr'), ('ドラム', 'Dr'), ('drum', 'Dr'), ('drums', 'Dr'),
    ('Pf', 'Pf'), ('ピアノ', 'Pf'), ('piano', 'Pf'),
    ('Key', 'Key'), ('キーボード / シンセサイザー', 'Key'), ('キーボード', 'Key'), ('シンセサイザー', 'Key'), ('keyboard', 'Key'), ('synthesizer', 'Key'), ('synth', 'Key'),
    ('Org', 'Org'), ('オルガン', 'Org'), ('organ', 'Org'),
    ('Cel', 'Cel'), ('チェレスタ', 'Cel'), ('celesta', 'Cel'),
    ('Sop', 'Sop'), ('ソプラノ', 'Sop'), ('soprano', 'Sop'),
    ('Alt', 'Alt'), ('アルト', 'Alt'), ('alto', 'Alt'),
    ('Ten', 'Ten'), ('テナー', 'Ten'), ('tenor', 'Ten'),
    ('Bas', 'Bas'), ('バス', 'Bas'), ('bass', 'Bas'), ('bass voice', 'Bas'),
    ('Bar', 'Bar'), ('バリトン', 'Bar'), ('baritone', 'Bar')
),
aliases AS (
  SELECT
    lower(regexp_replace(normalize(alias, NFKC), '[[:space:].．]', '', 'g')) AS alias_key,
    abbreviation
  FROM alias_values
),
part_rows(table_name, row_key, part_value) AS (
  SELECT 'public.profiles', id::text, part
  FROM public.profiles
  WHERE part IS NOT NULL AND part <> ''
  UNION ALL
  SELECT 'public.school_memberships', user_id::text || ':' || school_id::text, part
  FROM public.school_memberships
  WHERE part IS NOT NULL AND part <> ''
  UNION ALL
  SELECT 'public.equipment_loans.borrower_part', id::text, borrower_part
  FROM public.equipment_loans
  WHERE borrower_part IS NOT NULL AND borrower_part <> ''
  UNION ALL
  SELECT 'auth.users.raw_user_meta_data.part', id::text, raw_user_meta_data ->> 'part'
  FROM auth.users
  WHERE raw_user_meta_data ? 'part'
    AND raw_user_meta_data ->> 'part' IS NOT NULL
    AND raw_user_meta_data ->> 'part' <> ''
),
tokens AS (
  SELECT
    r.table_name,
    r.row_key,
    r.part_value AS original_part,
    split.token,
    split.ordinality,
    lower(regexp_replace(normalize(btrim(split.token), NFKC), '[[:space:].．]', '', 'g')) AS alias_key
  FROM part_rows AS r
  CROSS JOIN LATERAL regexp_split_to_table(
    r.part_value,
    '[[:space:]]*[,、，／][[:space:]]*|[[:space:]]+/[[:space:]]+'
  ) WITH ORDINALITY AS split(token, ordinality)
  WHERE btrim(split.token) <> ''
),
mapped_tokens AS (
  SELECT
    t.table_name,
    t.row_key,
    t.original_part,
    t.ordinality,
    coalesce(a.abbreviation, t.token) AS normalized_token
  FROM tokens AS t
  LEFT JOIN aliases AS a USING (alias_key)
),
deduplicated_tokens AS (
  SELECT DISTINCT ON (table_name, row_key, normalized_token)
    table_name, row_key, original_part, ordinality, normalized_token
  FROM mapped_tokens
  ORDER BY table_name, row_key, normalized_token, ordinality
),
normalized_rows AS (
  SELECT
    table_name,
    row_key,
    original_part,
    string_agg(normalized_token, ' / ' ORDER BY ordinality) AS normalized_part
  FROM deduplicated_tokens
  GROUP BY table_name, row_key, original_part
),
changes AS (
  SELECT * FROM normalized_rows
  WHERE original_part IS DISTINCT FROM normalized_part
),
target_tables(table_name) AS (
  VALUES
    ('public.profiles'),
    ('public.school_memberships'),
    ('public.equipment_loans.borrower_part'),
    ('auth.users.raw_user_meta_data.part')
),
summary AS (
  SELECT t.table_name, count(c.row_key)::bigint AS affected_rows
  FROM target_tables AS t
  LEFT JOIN changes AS c USING (table_name)
  GROUP BY t.table_name
)
SELECT 'SUMMARY'::text AS result_type, table_name, NULL::text AS row_key,
       NULL::text AS original_part, NULL::text AS normalized_part, affected_rows
FROM summary
UNION ALL
SELECT 'DETAIL', table_name, row_key, original_part, normalized_part, NULL::bigint
FROM changes
ORDER BY result_type, table_name, row_key NULLS FIRST;

-- ============================================================
-- 本反映 UPDATE（上の差分を確認後、この文全体を実行）
-- ============================================================
WITH
alias_values(alias, abbreviation) AS (
  VALUES
    ('Picc', 'Picc'), ('ピッコロ', 'Picc'), ('piccolo', 'Picc'),
    ('Fl', 'Fl'), ('フルート', 'Fl'), ('flute', 'Fl'),
    ('Ob', 'Ob'), ('オーボエ', 'Ob'), ('oboe', 'Ob'),
    ('EH', 'EH'), ('イングリッシュホルン', 'EH'), ('english horn', 'EH'), ('cor anglais', 'EH'),
    ('Fg', 'Fg'), ('バスーン / ファゴット', 'Fg'), ('バスーン', 'Fg'), ('ファゴット', 'Fg'), ('bassoon', 'Fg'), ('fagott', 'Fg'), ('basson', 'Fg'),
    ('Cl', 'Cl'), ('クラリネット', 'Cl'), ('clarinet', 'Cl'),
    ('B.Cl', 'B.Cl'), ('バスクラリネット', 'B.Cl'), ('bass clarinet', 'B.Cl'), ('bass clar', 'B.Cl'),
    ('A.Sax', 'A.Sax'), ('アルトサックス', 'A.Sax'), ('alto sax', 'A.Sax'), ('alto saxophone', 'A.Sax'),
    ('T.Sax', 'T.Sax'), ('テナーサックス', 'T.Sax'), ('tenor sax', 'T.Sax'), ('tenor saxophone', 'T.Sax'),
    ('B.Sax', 'B.Sax'), ('バリトンサックス', 'B.Sax'), ('baritone sax', 'B.Sax'), ('baritone saxophone', 'B.Sax'),
    ('S.Sax', 'S.Sax'), ('ソプラノサックス', 'S.Sax'), ('soprano sax', 'S.Sax'), ('soprano saxophone', 'S.Sax'),
    ('Tp', 'Tp'), ('トランペット', 'Tp'), ('trumpet', 'Tp'),
    ('Cor', 'Cor'), ('コルネット', 'Cor'), ('cornet', 'Cor'),
    ('Flg', 'Flg'), ('フリューゲルホルン', 'Flg'), ('flugelhorn', 'Flg'),
    ('Hr', 'Hr'), ('ホルン', 'Hr'), ('french horn', 'Hr'), ('horn', 'Hr'),
    ('Tb', 'Tb'), ('トロンボーン', 'Tb'), ('trombone', 'Tb'),
    ('B.Tb', 'B.Tb'), ('バストロンボーン', 'B.Tb'), ('bass trombone', 'B.Tb'),
    ('Euph', 'Euph'), ('ユーフォニアム', 'Euph'), ('euphonium', 'Euph'),
    ('Tub', 'Tub'), ('チューバ', 'Tub'), ('tuba', 'Tub'),
    ('Vn', 'Vn'), ('ヴァイオリン', 'Vn'), ('バイオリン', 'Vn'), ('violin', 'Vn'),
    ('1stVn', '1stVn'), ('第1ヴァイオリン', '1stVn'), ('第1バイオリン', '1stVn'), ('1st violin', '1stVn'), ('first violin', '1stVn'),
    ('2ndVn', '2ndVn'), ('第2ヴァイオリン', '2ndVn'), ('第2バイオリン', '2ndVn'), ('2nd violin', '2ndVn'), ('second violin', '2ndVn'),
    ('Va', 'Va'), ('ヴィオラ', 'Va'), ('ビオラ', 'Va'), ('viola', 'Va'),
    ('Vc', 'Vc'), ('チェロ', 'Vc'), ('cello', 'Vc'),
    ('Cb', 'Cb'), ('コントラバス / ストリングベース', 'Cb'), ('コントラバス', 'Cb'), ('ストリングベース', 'Cb'), ('double bass', 'Cb'), ('contrabass', 'Cb'), ('string bass', 'Cb'),
    ('Hp', 'Hp'), ('ハープ', 'Hp'), ('harp', 'Hp'),
    ('A.Gt', 'A.Gt'), ('アコースティックギター', 'A.Gt'), ('acoustic guitar', 'A.Gt'),
    ('C.Gt', 'C.Gt'), ('クラシックギター', 'C.Gt'), ('classical guitar', 'C.Gt'),
    ('Mand', 'Mand'), ('マンドリン', 'Mand'), ('mandolin', 'Mand'),
    ('Uk', 'Uk'), ('ウクレレ', 'Uk'), ('ukulele', 'Uk'),
    ('E.Gt', 'E.Gt'), ('エレキギター', 'E.Gt'), ('electric guitar', 'E.Gt'), ('e-guitar', 'E.Gt'),
    ('E.Ba', 'E.Ba'), ('エレキベース', 'E.Ba'), ('electric bass', 'E.Ba'), ('bass guitar', 'E.Ba'), ('e-bass', 'E.Ba'),
    ('Perc', 'Perc'), ('パーカッション', 'Perc'), ('percussion', 'Perc'),
    ('Timp', 'Timp'), ('ティンパニ', 'Timp'), ('timpani', 'Timp'),
    ('Dr', 'Dr'), ('ドラム', 'Dr'), ('drum', 'Dr'), ('drums', 'Dr'),
    ('Pf', 'Pf'), ('ピアノ', 'Pf'), ('piano', 'Pf'),
    ('Key', 'Key'), ('キーボード / シンセサイザー', 'Key'), ('キーボード', 'Key'), ('シンセサイザー', 'Key'), ('keyboard', 'Key'), ('synthesizer', 'Key'), ('synth', 'Key'),
    ('Org', 'Org'), ('オルガン', 'Org'), ('organ', 'Org'),
    ('Cel', 'Cel'), ('チェレスタ', 'Cel'), ('celesta', 'Cel'),
    ('Sop', 'Sop'), ('ソプラノ', 'Sop'), ('soprano', 'Sop'),
    ('Alt', 'Alt'), ('アルト', 'Alt'), ('alto', 'Alt'),
    ('Ten', 'Ten'), ('テナー', 'Ten'), ('tenor', 'Ten'),
    ('Bas', 'Bas'), ('バス', 'Bas'), ('bass', 'Bas'), ('bass voice', 'Bas'),
    ('Bar', 'Bar'), ('バリトン', 'Bar'), ('baritone', 'Bar')
),
aliases AS (
  SELECT
    lower(regexp_replace(normalize(alias, NFKC), '[[:space:].．]', '', 'g')) AS alias_key,
    abbreviation
  FROM alias_values
),
part_rows(table_name, row_key, part_value) AS (
  SELECT 'public.profiles', id::text, part
  FROM public.profiles
  WHERE part IS NOT NULL AND part <> ''
  UNION ALL
  SELECT 'public.school_memberships', user_id::text || ':' || school_id::text, part
  FROM public.school_memberships
  WHERE part IS NOT NULL AND part <> ''
  UNION ALL
  SELECT 'public.equipment_loans.borrower_part', id::text, borrower_part
  FROM public.equipment_loans
  WHERE borrower_part IS NOT NULL AND borrower_part <> ''
  UNION ALL
  SELECT 'auth.users.raw_user_meta_data.part', id::text, raw_user_meta_data ->> 'part'
  FROM auth.users
  WHERE raw_user_meta_data ? 'part'
    AND raw_user_meta_data ->> 'part' IS NOT NULL
    AND raw_user_meta_data ->> 'part' <> ''
),
tokens AS (
  SELECT
    r.table_name,
    r.row_key,
    r.part_value AS original_part,
    split.token,
    split.ordinality,
    lower(regexp_replace(normalize(btrim(split.token), NFKC), '[[:space:].．]', '', 'g')) AS alias_key
  FROM part_rows AS r
  CROSS JOIN LATERAL regexp_split_to_table(
    r.part_value,
    '[[:space:]]*[,、，／][[:space:]]*|[[:space:]]+/[[:space:]]+'
  ) WITH ORDINALITY AS split(token, ordinality)
  WHERE btrim(split.token) <> ''
),
mapped_tokens AS (
  SELECT
    t.table_name,
    t.row_key,
    t.original_part,
    t.ordinality,
    coalesce(a.abbreviation, t.token) AS normalized_token
  FROM tokens AS t
  LEFT JOIN aliases AS a USING (alias_key)
),
deduplicated_tokens AS (
  SELECT DISTINCT ON (table_name, row_key, normalized_token)
    table_name, row_key, original_part, ordinality, normalized_token
  FROM mapped_tokens
  ORDER BY table_name, row_key, normalized_token, ordinality
),
normalized_rows AS (
  SELECT
    table_name,
    row_key,
    original_part,
    string_agg(normalized_token, ' / ' ORDER BY ordinality) AS normalized_part
  FROM deduplicated_tokens
  GROUP BY table_name, row_key, original_part
),
changes AS (
  SELECT * FROM normalized_rows
  WHERE original_part IS DISTINCT FROM normalized_part
),
updated_profiles AS (
  UPDATE public.profiles AS target
  SET part = changes.normalized_part
  FROM changes
  WHERE changes.table_name = 'public.profiles'
    AND target.id::text = changes.row_key
    AND target.part IS DISTINCT FROM changes.normalized_part
  RETURNING 1
),
updated_memberships AS (
  UPDATE public.school_memberships AS target
  SET part = changes.normalized_part
  FROM changes
  WHERE changes.table_name = 'public.school_memberships'
    AND target.user_id::text || ':' || target.school_id::text = changes.row_key
    AND target.part IS DISTINCT FROM changes.normalized_part
  RETURNING 1
),
updated_loans AS (
  UPDATE public.equipment_loans AS target
  SET borrower_part = changes.normalized_part
  FROM changes
  WHERE changes.table_name = 'public.equipment_loans.borrower_part'
    AND target.id::text = changes.row_key
    AND target.borrower_part IS DISTINCT FROM changes.normalized_part
  RETURNING 1
),
updated_auth_metadata AS (
  UPDATE auth.users AS target
  SET raw_user_meta_data = jsonb_set(
    coalesce(target.raw_user_meta_data, '{}'::jsonb),
    '{part}',
    to_jsonb(changes.normalized_part),
    false
  )
  FROM changes
  WHERE changes.table_name = 'auth.users.raw_user_meta_data.part'
    AND target.id::text = changes.row_key
    AND target.raw_user_meta_data ->> 'part' IS DISTINCT FROM changes.normalized_part
  RETURNING 1
),
updated_counts(table_name, updated_rows) AS (
  SELECT 'public.profiles', count(*)::bigint FROM updated_profiles
  UNION ALL
  SELECT 'public.school_memberships', count(*)::bigint FROM updated_memberships
  UNION ALL
  SELECT 'public.equipment_loans.borrower_part', count(*)::bigint FROM updated_loans
  UNION ALL
  SELECT 'auth.users.raw_user_meta_data.part', count(*)::bigint FROM updated_auth_metadata
)
SELECT table_name, updated_rows
FROM updated_counts
ORDER BY table_name;