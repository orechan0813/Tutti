    const SUPABASE_URL = 'https://wqdrpyrblirifljccyua.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_0DnFWVsGjn85uZpZwoFrNw_EGNoij_t';
    const invitationCodeFromUrl = (new URLSearchParams(window.location.search).get('invite') || '').trim().toUpperCase();
    const validInvitationCodeFromUrl = /^[0-9A-F]{12}$/.test(invitationCodeFromUrl) ? invitationCodeFromUrl : '';
    const realSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    let supabaseClient = realSupabaseClient;
    let demoActive = false;
    const dayKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
    const japanDateKey = value => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
    const japanGreeting = () => {
      const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
      return hour < 11 ? 'おはよう' : hour < 18 ? 'こんにちは' : 'こんばんは';
    };
    const shiftDay = offset => { const date = new Date(); date.setDate(date.getDate()+offset); return dayKey(date); };
    const seed = {
      isAdmin: true,
      theme: { page: '#f3f5ef', ink: '#19332f', font: 'DM Sans' },
      events: [
        { date: shiftDay(0), title: '合奏練習', time: '16:00', place: '音楽室', detail: '文化祭ステージに向けた全体合奏' },
        { date: shiftDay(2), title: 'パート練習', time: '15:45', place: '音楽室・各教室', detail: '木管・金管に分かれて練習' },
        { date: shiftDay(5), title: '合奏練習', time: '13:30', place: '音楽室', detail: '定期演奏会 第2部' },
        { date: shiftDay(-3), title: '基礎合奏', time: '16:00', place: '音楽室', detail: 'ロングトーン・チューニング' }
      ],
      notices: [
        { title: '定期演奏会の係決めについて', body: '今週金曜日までに希望の係をフォームに入力してください。', date: shiftDay(-1), mark: '♪' },
        { title: '譜面台の返却をお願いします', body: '倉庫前に置いた譜面台は今日中に片付けましょう。', date: shiftDay(-2), mark: '!' }
      ],
      absences: [
        { name: '田中 美咲', detail: '体調不良 · 今日はお休み', date: shiftDay(0) },
        { name: '小林 蓮', detail: '習い事 · 17:30頃到着', date: shiftDay(0) },
        { name: '山本 葵', detail: '公欠 · 大会参加', date: shiftDay(2) },
        { name: '伊藤 湊', detail: '家の用事 · お休み', date: shiftDay(-3) }
      ],
      meters: [{ name: 'メトロノーム A', status: '貸出中 · 田中さん' }, { name: 'メトロノーム B', status: '貸出できます' }, { name: 'メトロノーム C', status: '貸出できます' }],
      lost: { title: '黒い譜面ファイル', body: '音楽室の窓際で見つかりました。持ち主の方は部長まで。', image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=440&q=80', date: shiftDay(-1) },
      requests: [
        { id: 1, type: '遅刻・欠席', title: '今日の練習を欠席します', body: '体調不良のためお休みします。', name: '田中 美咲', date: shiftDay(0), status: '確認待ち' },
        { id: 2, type: '購入・修理', title: 'クラリネットのリードケース', body: 'ケースの留め具が壊れてしまいました。', name: '高橋 凛', date: shiftDay(-1), status: '確認待ち' },
        { id: 3, type: '落とし物', title: '水色のタオル', body: '音楽室の後ろの席で見つけました。', name: '渡辺 悠', date: shiftDay(-2), status: '対応済み' }
      ],
      members: [{ name: '佐藤 ひかり', role: true }, { name: '鈴木 颯太', role: true }, { name: '田中 美咲', role: false }, { name: '小林 蓮', role: false }, { name: '高橋 凛', role: false }, { name: '山本 葵', role: false }],
      songs: [
        { id: 'song-1', title: 'アルセナール', byline: 'ヤン・ヴァンデルロースト', sortKey: 'Arsenale', drive: 'https://drive.google.com/', youtube: 'https://www.youtube.com/results?search_query=Arsenal+Van+der+Roost' },
        { id: 'song-2', title: '宝島', byline: '和泉 宏隆 / 真島 俊夫 編曲', sortKey: 'Takarajima', drive: 'https://drive.google.com/', youtube: 'https://www.youtube.com/results?search_query=Takarajima+wind+orchestra' },
        { id: 'song-3', title: 'ディープ・パープル・メドレー', byline: '佐橋 俊彦 編曲', sortKey: 'Deep Purple Medley', drive: 'https://drive.google.com/', youtube: 'https://www.youtube.com/results?search_query=Deep+Purple+Medley+wind+orchestra' },
        { id: 'song-4', title: 'マードックからの最後の手紙', byline: '樽屋 雅徳', sortKey: 'The Last Letter from Murdoch', drive: 'https://drive.google.com/', youtube: 'https://www.youtube.com/results?search_query=Murdoch+wind+orchestra' },
        { id: 'song-5', title: '銀河鉄道999', byline: 'タケカワ ユキヒデ / 樽屋 雅徳 編曲', sortKey: 'Galaxy Express 999', drive: 'https://drive.google.com/', youtube: 'https://www.youtube.com/results?search_query=Galaxy+Express+999+wind+orchestra' }
      ]
    };
    const emptyWorkspace = () => ({ isAdmin: false, isOwner: false, plan: 'free', schoolId: null, schoolName: '', clubName: '', inviteCode: '', userName: '', userId: null, groups: [], theme: { page: '#f3f5ef', ink: '#19332f', font: 'DM Sans' }, events: [], notices: [], absences: [], equipmentItems: [], equipmentLoans: [], equipmentLedger: [], lost: { title: '落とし物の報告はありません', body: '', image: '', date: dayKey(new Date()) }, requests: [], members: [], songs: [] });
    let data = emptyWorkspace();
    let currentSession = null;
    let currentProfile = null;
    let realtimeChannel = null;
    let loadSequence = 0;
    let sessionLoadUserId = null;
    let sessionLoadPromise = null;
    const welcomeEmailAttempts = new Set();
    let authMessage = '';
    let authMode = 'signin';
    let signupType = validInvitationCodeFromUrl ? 'join' : 'create';
    let pendingConfirmationEmail = '';
    let pendingOtpEmail = '';
    let authRequestInProgress = false;
    let onboardingRequired = false;
    let onboardingProfile = null;
    let activePage = 'home';
    let equipmentLedgerFilters = { search: '', category: '', status: '' };
    const tunerState = {
      view: 'metronome', bpm: 120, beats: 4, subdivision: 1, volume: 0.7, accentPattern: 0,
      flash: false, vibrate: false, a4: (() => { try { const value = Number(localStorage.getItem('tutti.tuner.a4')); return value >= 435 && value <= 446 ? value : 442; } catch { return 442; } })(),
      transposition: 'C', noteStyle: 'letters', tapTimes: [], audioContext: null, scheduler: null,
      nextTickTime: 0, tickCount: 0, beatEvents: [], scheduledOscillators: new Set(), startInProgress: false,
      startSequence: 0, currentBeat: { time: 0, index: 0 },
      backgroundAudio: null, referenceOscillator: null, referenceGain: null, referenceNote: 'A4',
      micContext: null, micStream: null, analyser: null, micBuffer: null, micActive: false,
      micError: '', pitch: null, pitchHistory: [], lastPitchAt: 0, animationFrame: 0, flashTimer: null
    };
    let coachmark = { active: false, step: 0, stage: '' };
    let coachmarkTarget = null;
    let coachmarkTransitionTimer = null;
    let coachmarkThemeSaveInProgress = false;
    let calendarDate = new Date();
    let selectedDate = dayKey(new Date());
    let selectedReason = '体調不良';
    let absenceKind = '欠席';
    const clocks = {
      arrival: { hour: null, minute: null, step: 'hour', area: 'clockArea' },
      pickCreate: { hour: null, minute: null, step: 'hour', area: 'pick-create' },
      pickEdit: { hour: null, minute: null, step: 'hour', area: 'pick-edit' }
    };
    function freshScheduleDraft() { return { start: '16:00', end: null, items: [], picker: null }; }
    const scheduleDrafts = { create: freshScheduleDraft(), edit: freshScheduleDraft() };
    const EVENT_DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
    const freshNewEventDraft = () => {
      const date = shiftDay(1);
      return { defaultDate: date, date, title: '', place: '', detail: '' };
    };
    const eventDraftStorage = {
      key(groupId) { return `tutti_event_draft_new_${groupId}`; },
      load(key) {
        try {
          const serialized = localStorage.getItem(key);
          if (!serialized) return null;
          let draft;
          try { draft = JSON.parse(serialized); }
          catch {
            localStorage.removeItem(key);
            return null;
          }
          const validTime = value => value === null || (typeof value === 'string'
            && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value));
          const validDate = value => {
            if (value === '') return true;
            if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
            const date = new Date(`${value}T00:00:00Z`);
            return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
          };
          const valid = draft && typeof draft === 'object'
            && Number.isFinite(draft.updatedAt) && draft.updatedAt <= Date.now()
            && Date.now() - draft.updatedAt <= EVENT_DRAFT_TTL_MS
            && typeof draft.defaultDate === 'string' && validDate(draft.defaultDate) && draft.defaultDate !== ''
            && validDate(draft.date)
            && ['title', 'place', 'detail'].every(key => typeof draft[key] === 'string')
            && draft.schedule && typeof draft.schedule === 'object'
            && validTime(draft.schedule.start) && validTime(draft.schedule.end)
            && Array.isArray(draft.schedule.items) && draft.schedule.items.length <= 30
            && draft.schedule.items.every(item => item && typeof item.title === 'string'
              && validTime(item.start) && validTime(item.end));
          if (!valid) {
            localStorage.removeItem(key);
            return null;
          }
          return draft;
        } catch (error) {
          console.warn('Could not read event draft', error);
          return null;
        }
      },
      save(key, draft) {
        try { localStorage.setItem(key, JSON.stringify({ ...draft, updatedAt: Date.now() })); }
        catch (error) { console.warn('Could not save event draft', error); }
      },
      remove(key) {
        try { localStorage.removeItem(key); }
        catch (error) { console.warn('Could not remove event draft', error); }
      }
    };
    let newEventDraft = freshNewEventDraft();
    let newEventDraftReady = false;
    let newEventDraftRestored = false;
    let activeNewEventDraftKey = '';
    let newEventDraftSaveTimer = null;
    let pendingNewEventDraftSave = null;
    let expandedEventId = null;
    const clockValue = key => `${String(clocks[key].hour).padStart(2, '0')}:${String(clocks[key].minute).padStart(2, '0')}`;
    let toastTimer;
    let deferredInstallPrompt = null;
    const content = document.getElementById('content');
    const modalBackdrop = document.getElementById('modalBackdrop');
    const modal = document.getElementById('modal');
    let privacyPolicyAccepted = (() => {
      try { return sessionStorage.getItem('tutti.registrationPrivacyAccepted') === '1'; } catch { return false; }
    })();
    let privacyPolicyModalOpen = false;
    const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
    const isDummyEmail = value => {
      const email = String(value).trim().toLowerCase();
      if (email === 'hoshino.kotoha@example.com') return false;
      const domain = email.split('@').pop();
      return ['example.com', 'example.org', 'example.net', 'test.com', 'test.org', 'invalid'].some(
        blocked => domain === blocked || domain.endsWith(`.${blocked}`)
      );
    };
    const dateLabel = value => new Intl.DateTimeFormat('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' }).format(new Date(`${value}T12:00:00`));
    const initials = name => name.replace(/\s/g, '').slice(0,1);
    const setTheme = () => {
      document.documentElement.style.setProperty('--page', data.theme.page || '#f3f5ef');
      document.documentElement.style.setProperty('--ink', data.theme.ink || '#19332f');
      const font = data.theme.font === 'Noto Sans JP' ? '"Noto Sans JP", sans-serif' : '"DM Sans", "Noto Sans JP", sans-serif';
      document.documentElement.style.setProperty('--font', font);
    };
    const checkedData = result => {
      if (result.error) throw result.error;
      return result.data;
    };
    async function readRows(query, tableName) {
      const { data: rows, error } = await query;
      if (error) {
        if (error.code === 'PGRST205' || error.code === '42P01') {
          console.warn(`Optional table ${tableName} is unavailable; using an empty list.`);
          return [];
        }
        throw error;
      }
      return Array.isArray(rows) ? rows : [];
    }
    async function readOptionalRow(query, tableName) {
      const { data: row, error } = await query;
      if (error) {
        if (error.code === 'PGRST205' || error.code === '42P01') {
          console.warn(`Optional table ${tableName} is unavailable; using defaults.`);
          return null;
        }
        throw error;
      }
      return row || null;
    }
    const reportKindLabel = kind => ({ absence: '遅刻・欠席', early_leave: '早退', purchase_repair: '購入・修理', lost_found: '落とし物' }[kind] || kind);
    const isAttendanceReportKind = kind => kind === 'absence' || kind === 'early_leave';
    const reportStatusLabel = status => ({ pending: '確認待ち', approved: '確認済み', rejected: '却下', resolved: '対応済み' }[status] || status);
    const partCategories = [
      { name: '木管楽器', parts: [
        ['Picc', 'ピッコロ', 'piccolo'], ['Fl', 'フルート', 'flute'], ['Ob', 'オーボエ', 'oboe'],
        ['EH', 'イングリッシュホルン', 'english horn', 'cor anglais'], ['Fg', 'バスーン / ファゴット', 'バスーン', 'ファゴット', 'bassoon', 'fagott', 'basson'],
        ['Cl', 'クラリネット', 'clarinet'], ['B.Cl', 'バスクラリネット', 'bass clarinet', 'bass clar'],
        ['A.Sax', 'アルトサックス', 'alto sax', 'alto saxophone'], ['T.Sax', 'テナーサックス', 'tenor sax', 'tenor saxophone'],
        ['B.Sax', 'バリトンサックス', 'baritone sax', 'baritone saxophone'], ['S.Sax', 'ソプラノサックス', 'soprano sax', 'soprano saxophone']
      ] },
      { name: '金管楽器', parts: [
        ['Tp', 'トランペット', 'trumpet'], ['Cor', 'コルネット', 'cornet'], ['Flg', 'フリューゲルホルン', 'flugelhorn', 'flugel horn'],
        ['Hr', 'ホルン', 'french horn', 'horn'], ['Tb', 'トロンボーン', 'trombone'], ['B.Tb', 'バストロンボーン', 'bass trombone'],
        ['Euph', 'ユーフォニアム', 'euphonium'], ['Tub', 'チューバ', 'tuba']
      ] },
      { name: '弦楽器', parts: [
        ['Vn', 'ヴァイオリン', 'バイオリン', 'violin'], ['1stVn', '第1ヴァイオリン', '第1バイオリン', '1st violin', 'first violin'],
        ['2ndVn', '第2ヴァイオリン', '第2バイオリン', '2nd violin', 'second violin'], ['Va', 'ヴィオラ', 'ビオラ', 'viola'], ['Vc', 'チェロ', 'cello'],
        ['Cb', 'コントラバス / ストリングベース', 'コントラバス', 'ストリングベース', 'double bass', 'contrabass', 'string bass'],
        ['Hp', 'ハープ', 'harp'], ['A.Gt', 'アコースティックギター', 'acoustic guitar'], ['C.Gt', 'クラシックギター', 'classical guitar'],
        ['Mand', 'マンドリン', 'mandolin'], ['Uk', 'ウクレレ', 'ukulele'], ['E.Gt', 'エレキギター', 'electric guitar', 'e-guitar'],
        ['E.Ba', 'エレキベース', 'electric bass', 'bass guitar', 'e-bass']
      ] },
      { name: '打楽器', parts: [
        ['Perc', 'パーカッション', 'percussion'], ['Timp', 'ティンパニ', 'timpani'], ['Dr', 'ドラム', 'drum', 'drums']
      ] },
      { name: '鍵盤楽器', parts: [
        ['Pf', 'ピアノ', 'piano'], ['Key', 'キーボード / シンセサイザー', 'キーボード', 'シンセサイザー', 'keyboard', 'synthesizer', 'synth'],
        ['Org', 'オルガン', 'organ'], ['Cel', 'チェレスタ', 'celesta']
      ] },
      { name: '声楽', parts: [
        ['Sop', 'ソプラノ', 'soprano'], ['Alt', 'アルト', 'alto'], ['Ten', 'テナー', 'tenor'], ['Bas', 'バス', 'bass', 'bass voice'], ['Bar', 'バリトン', 'baritone']
      ] }
    ];
    const partLookupKey = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[\s.．]/g, '');
    const partAliases = new Map(partCategories.flatMap(category => category.parts.flatMap(([abbr, ...names]) =>
      [abbr, ...names].map(name => [partLookupKey(name), abbr])
    )));
    const normalizePartName = part => {
      const value = String(part || '').trim();
      return partAliases.get(partLookupKey(value)) || value;
    };
    const getPartAbbr = normalizePartName;
    const splitPartValues = part => String(part || '').split(/\s*[,、，／]\s*|\s\/\s/).map(value => value.trim()).filter(Boolean);
    const formatPart = part => [...new Set(splitPartValues(part).map(normalizePartName).filter(Boolean))].join(' / ');
    function partControlMarkup(id, label, value = '', options = {}) {
      const name = options.name || id;
      const normalizedValue = normalizePartName(value);
      const knownPart = partAliases.has(partLookupKey(value));
      const isOther = Boolean(value) && !knownPart;
      const selectValue = isOther ? '__other__' : normalizedValue;
      const selectOptions = partCategories.map(category => `<optgroup label="${category.name}">${category.parts.map(([abbr, japanese]) => `<option value="${escapeHtml(abbr)}" ${selectValue === abbr ? 'selected' : ''}>${escapeHtml(japanese)} (${escapeHtml(abbr)})</option>`).join('')}</optgroup>`).join('');
      const maxLength = options.maxLength || 80;
      return `<div class="field"><label for="${escapeHtml(id)}">${escapeHtml(label)}</label><select id="${escapeHtml(id)}" name="${escapeHtml(name)}" data-part-select ${options.required ? 'required' : ''}><option value="" ${!selectValue ? 'selected' : ''}>パートを選択</option>${selectOptions}<optgroup label="その他"><option value="__other__" ${isOther ? 'selected' : ''}>その他</option></optgroup></select></div><div class="field" data-part-other-field="${escapeHtml(id)}" ${isOther ? '' : 'hidden'}><label for="${escapeHtml(id)}Other">パートを入力</label><input id="${escapeHtml(id)}Other" name="${escapeHtml(name)}Other" data-part-other maxlength="${maxLength}" autocomplete="off" placeholder="例：指揮、マネージャー、PA" value="${isOther ? escapeHtml(value) : ''}" ${isOther ? 'required' : ''}></div>`;
    }
    function readPartControl(id) {
      const select = document.getElementById(id);
      if (!select || !select.value) return '';
      if (select.value === '__other__') return String(document.getElementById(`${id}Other`)?.value || '').trim();
      return normalizePartName(select.value);
    }
    const combinePartControls = (...ids) => ids.map(readPartControl).filter(Boolean).join(' / ');
    function currentGrade(grade, gradeAsOf) {
      if (!grade || !gradeAsOf) return null;
      const schoolYear = value => {
        const [year, month, day] = value.split('-').map(Number);
        return year - (month < 4 || (month === 4 && day < 2) ? 1 : 0);
      };
      const today = japanDateKey(new Date());
      return Math.max(1, Math.min(3, Number(grade) + schoolYear(today) - schoolYear(gradeAsOf)));
    }
    const gradeLabel = grade => grade ? `${grade}年生` : '学年未設定';
    const partOrder = new Map(partCategories.flatMap(category => category.parts.map(([abbr]) => abbr)).map((abbr, index) => [abbr, index]));
    function parseArrivalTime(value) {
      const match = /^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d+)?)?$/.exec(String(value ?? '').trim());
      if (!match) return null;
      const hours = Number(match[1]), minutes = Number(match[2]);
      return { seconds: hours * 3600 + minutes * 60 + Number(match[3] || 0), label: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}` };
    }
    function buildTodayAttendance(todayAbsences, now = new Date()) {
      const latestReports = new Map();
      [...todayAbsences].sort((left, right) => (Date.parse(right.createdAt) || 0) - (Date.parse(left.createdAt) || 0)).forEach(report => {
        if (report.reporterId && !latestReports.has(report.reporterId)) latestReports.set(report.reporterId, report);
      });
      const nowSeconds = Number.isFinite(now.getTime()) ? now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds() : -1;
      return data.members.map(member => {
        const report = latestReports.get(member.id);
        if (!report) return { member, status: 'planned', label: '出席予定', detail: '出欠連絡なし' };
        const arrival = parseArrivalTime(report.arrivalAt);
        if (report.isEarlyLeave) {
          const hasLeft = arrival && nowSeconds > arrival.seconds;
          return { member, status: hasLeft ? 'early_left' : 'early_leave', label: hasLeft ? '早退済み' : '早退予定', detail: report.detail || '早退連絡あり' };
        }
        const isLate = report.isLate || Boolean(report.arrivalAt) || String(report.title || '').includes('遅刻');
        if (isLate && arrival && nowSeconds > arrival.seconds) {
          return { member, status: 'present', label: '在席中', detail: `遅刻連絡 · ${arrival.label}到着予定` };
        }
        if (isLate) {
          return { member, status: 'late', label: '遅刻中・未着', detail: arrival ? `到着予定 ${arrival.label}` : '到着時刻不明' };
        }
        return { member, status: 'absent', label: '欠席', detail: report.detail || '欠席連絡あり' };
      }).sort((left, right) => {
        const leftPart = splitPartValues(left.member.part)[0] || '';
        const rightPart = splitPartValues(right.member.part)[0] || '';
        const leftOrder = partOrder.get(normalizePartName(leftPart)) ?? Number.MAX_SAFE_INTEGER;
        const rightOrder = partOrder.get(normalizePartName(rightPart)) ?? Number.MAX_SAFE_INTEGER;
        if (leftOrder !== rightOrder) return leftOrder - rightOrder;
        if (leftOrder === Number.MAX_SAFE_INTEGER && leftPart !== rightPart) return leftPart.localeCompare(rightPart, 'ja');
        const gradeDifference = (left.member.grade || 4) - (right.member.grade || 4);
        return gradeDifference || left.member.name.localeCompare(right.member.name, 'ja');
      });
    }
    function renderTodayAttendanceRoster() {
      const roster = document.getElementById('todayAttendanceRoster');
      if (!roster) return;
      const todayKey = dayKey(new Date());
      const todayAbsences = data.absences.filter(item => item.date === todayKey);
      const attendance = buildTodayAttendance(todayAbsences);
      const presentCount = attendance.filter(item => !['late', 'absent', 'early_left'].includes(item.status)).length;
      const count = document.getElementById('todayAttendanceCount');
      if (count) count.textContent = `${presentCount} / ${data.members.length}人在席中`;
      roster.innerHTML = attendance.length ? attendance.map(({ member, status, label, detail }) => `<div class="attendance-row"><div class="mini-avatar">${escapeHtml(initials(member.name))}</div><div class="person-info"><div class="person-name">${escapeHtml(member.name)}</div><div class="person-detail">${escapeHtml(member.part || 'パート未設定')} · ${escapeHtml(gradeLabel(member.grade))} · ${escapeHtml(detail)}</div></div><span class="attendance-badge ${status}">${label}</span></div>`).join('') : '<div class="empty-state">部員がいません。</div>';
    }
    function openTodayAttendance() {
      openModal('今日の部員', '<div class="attendance-summary" id="todayAttendanceCount"></div><div class="attendance-roster" id="todayAttendanceRoster"></div>');
      renderTodayAttendanceRoster();
    }
    const toJapanTime = value => new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(value));
    const activeSchoolKey = userId => `tutti.activeSchool.${userId}`;
    const readActiveSchool = userId => { try { return localStorage.getItem(activeSchoolKey(userId)); } catch { return null; } };
    const saveActiveSchool = (userId, schoolId) => { try { localStorage.setItem(activeSchoolKey(userId), schoolId); } catch {} };
    const cachedWorkspaceKey = userId => `tutti.cachedWorkspace.${userId}`;
    function readCachedWorkspace(userId) {
      try {
        const serialized = localStorage.getItem(cachedWorkspaceKey(userId));
        if (!serialized) return null;
        const cached = JSON.parse(serialized);
        if (!cached || cached.userId !== userId || typeof cached.schoolId !== 'string' || !cached.schoolId) throw new Error('Invalid cached workspace');
        const defaultTheme = emptyWorkspace().theme;
        const theme = cached.theme && typeof cached.theme === 'object' && !Array.isArray(cached.theme) ? cached.theme : defaultTheme;
        return {
          schoolId: cached.schoolId,
          schoolName: typeof cached.schoolName === 'string' ? cached.schoolName : '',
          clubName: typeof cached.clubName === 'string' ? cached.clubName : '',
          userName: typeof cached.userName === 'string' ? cached.userName : '',
          userId,
          isAdmin: cached.isAdmin === true,
          isOwner: cached.isOwner === true,
          theme: {
            page: typeof theme.page === 'string' ? theme.page : defaultTheme.page,
            ink: typeof theme.ink === 'string' ? theme.ink : defaultTheme.ink,
            font: typeof theme.font === 'string' ? theme.font : defaultTheme.font
          },
          inviteCode: typeof cached.inviteCode === 'string' ? cached.inviteCode : ''
        };
      } catch {
        try { localStorage.removeItem(cachedWorkspaceKey(userId)); } catch {}
        return null;
      }
    }
    function ensureWorkspaceData() {
      const defaults = emptyWorkspace();
      if (!data || typeof data !== 'object' || Array.isArray(data)) data = defaults;
      else data = { ...defaults, ...data };
      for (const key of ['groups', 'events', 'notices', 'absences', 'equipmentItems', 'equipmentLoans', 'equipmentLedger', 'requests', 'members', 'songs']) {
        if (!Array.isArray(data[key])) data[key] = [];
      }
      if (!data.theme || typeof data.theme !== 'object' || Array.isArray(data.theme)) data.theme = defaults.theme;
      else data.theme = { ...defaults.theme, ...data.theme };
      if (!data.lost || typeof data.lost !== 'object' || Array.isArray(data.lost)) data.lost = defaults.lost;
      else data.lost = { ...defaults.lost, ...data.lost };
      for (const key of ['title', 'body', 'image', 'date']) {
        if (typeof data.lost[key] !== 'string') data.lost[key] = defaults.lost[key];
      }
    }
    function saveCachedWorkspace() {
      if (demoActive || !currentSession?.user?.id || !data.schoolId) return;
      const cached = {
        schoolId: data.schoolId,
        schoolName: data.schoolName,
        clubName: data.clubName,
        userName: data.userName,
        userId: data.userId,
        isAdmin: data.isAdmin,
        isOwner: data.isOwner,
        theme: data.theme,
        inviteCode: data.inviteCode
      };
      try { localStorage.setItem(cachedWorkspaceKey(currentSession.user.id), JSON.stringify(cached)); } catch {}
    }
    async function loadAnnouncementRows(schoolId) {
      let result = await supabaseClient.from('announcements').select('id, title, body, created_at, author_id, recipient_ids').eq('school_id', schoolId).order('created_at', { ascending: false });
      if (result.error && result.error.code === '42703') {
        result = await supabaseClient.from('announcements').select('id, title, body, created_at').eq('school_id', schoolId).order('created_at', { ascending: false });
      }
      return checkedData(result) || [];
    }
    async function loadWorkspace(user, requestedSchoolId = data.schoolId || readActiveSchool(user.id)) {
      const sequence = ++loadSequence;
      const profile = checkedData(await supabaseClient.from('profiles').select('id, school_id, full_name, part, grade, grade_as_of, is_admin, is_onboarded').eq('id', user.id).maybeSingle());
      if (sequence !== loadSequence) return;
      if (!profile || !profile.is_onboarded) {
        currentProfile = null;
        onboardingRequired = true;
        onboardingProfile = profile;
        authMessage = '';
        render();
        return;
      }
      onboardingRequired = false;
      onboardingProfile = null;
      currentProfile = profile;
      let memberships = await readRows(
        supabaseClient.from('school_memberships').select('user_id, school_id, full_name, part, grade, grade_as_of, is_admin').eq('user_id', user.id),
        'school_memberships'
      );
      if (!memberships.length) {
        const legacyMembers = await readRows(
          supabaseClient.from('profiles').select('id, school_id, full_name, part, grade, grade_as_of, is_admin').eq('school_id', profile.school_id),
          'profiles'
        );
        memberships = legacyMembers.map(member => ({
          user_id: member.id,
          school_id: member.school_id,
          full_name: member.full_name,
          part: member.part,
          grade: member.grade,
          grade_as_of: member.grade_as_of,
          is_admin: member.is_admin,
        }));
        if (!memberships.length) {
          memberships = [{
            user_id: profile.id,
            school_id: profile.school_id,
            full_name: profile.full_name,
            part: profile.part,
            grade: profile.grade,
            grade_as_of: profile.grade_as_of,
            is_admin: profile.is_admin,
          }];
        }
      }
      const schoolIds = [...new Set(memberships.map(membership => membership.school_id))];
      const schoolRows = await readRows(
        supabaseClient.from('schools').select('id, school_name, club_name, invite_code').in('id', schoolIds),
        'schools'
      );
      const groups = memberships.map(membership => {
        const school = schoolRows.find(item => item.id === membership.school_id);
        return school ? {
          id: school.id,
          schoolName: school.school_name,
          clubName: school.club_name,
          fullName: membership.full_name,
          part: formatPart(membership.part),
          grade: currentGrade(membership.grade, membership.grade_as_of),
          isAdmin: membership.is_admin,
        } : null;
      }).filter(Boolean);
      const activeMembership = memberships.find(item => item.school_id === requestedSchoolId)
        || memberships.find(item => item.school_id === profile.school_id)
        || memberships[0];
      if (!activeMembership) throw new Error('参加中の団体が見つかりません。');
      const schoolId = activeMembership.school_id;
      saveActiveSchool(user.id, schoolId);
      const schoolData = schoolRows.find(item => item.id === schoolId);
      if (!schoolData) throw new Error('所属団体の情報を取得できません。');
      data.schoolId = schoolId;
      // 組織アカウント（この団体を作成した管理者）かどうか。SQL未実行でもアプリが止まらないよう、失敗したら false。
      let isOwner = false;
      let plan = 'free';
      try {
        const ownerCheck = await supabaseClient.rpc('is_school_owner', { p_school_id: schoolId });
        isOwner = !ownerCheck.error && ownerCheck.data === true;
        if (isOwner) {
          const planRow = await readOptionalRow(supabaseClient.from('school_plans').select('plan').eq('school_id', schoolId).maybeSingle(), 'school_plans');
          plan = planRow?.plan || 'free';
        }
      } catch (error) { isOwner = false; }
      const [members, scheduleRows, reports, songRows, announcementRows, settingsData, equipmentItemRows, equipmentLoanRows, scheduleItemRows, equipmentLedgerRows] = await Promise.all([
        readRows(supabaseClient.from('school_memberships').select('user_id, school_id, full_name, part, grade, grade_as_of, is_admin').eq('school_id', schoolId).order('full_name'), 'school_memberships'),
        readScheduleRows(schoolId),
        readRows(supabaseClient.from('reports').select('id, reporter_id, kind, report_date, title, reason, arrival_at, photo_url, status, created_at, updated_at').eq('school_id', schoolId).order('created_at', { ascending: false }), 'reports'),
        readRows(supabaseClient.from('songs').select('id, title, sort_reading, composer, arranger, drive_url, youtube_url, audio_file_path').eq('school_id', schoolId), 'songs'),
        loadAnnouncementRows(schoolId),
        readOptionalRow(supabaseClient.from('club_settings').select('theme_page, theme_ink, theme_font').eq('school_id', schoolId).maybeSingle(), 'club_settings'),
        readRows(supabaseClient.from('equipment_items').select('id, name, total_count').eq('school_id', schoolId).order('name'), 'equipment_items'),
        readRows(supabaseClient.from('equipment_loans').select('id, item_id, borrower_id, borrower_part, quantity, borrowed_at').eq('school_id', schoolId).is('returned_at', null).order('borrowed_at'), 'equipment_loans'),
        readRows(supabaseClient.from('schedule_items').select('id, schedule_id, title, start_time, end_time, sort_order').eq('school_id', schoolId).order('sort_order'), 'schedule_items'),
        readRows(supabaseClient.from('equipment_ledger').select('id, school_id, name, category, management_code, condition, usage_status, current_user_name, shareable_to_gatti, notes, updated_at, updated_by').eq('school_id', schoolId).order('name'), 'equipment_ledger')
      ]);
      if (sequence !== loadSequence) return;
      const reportsForView = await Promise.all(reports.map(async report => {
        let photoUrl = '';
        if (report.photo_url) {
          const signed = await supabaseClient.storage.from('report-photos').createSignedUrl(report.photo_url, 3600);
          if (!signed.error) photoUrl = signed.data.signedUrl;
        }
        return { ...report, photoUrl };
      }));
      data = {
        ...data,
        schoolId,
        groups,
        schoolName: schoolData.school_name,
        clubName: schoolData.club_name,
        inviteCode: schoolData.invite_code,
        userName: activeMembership.full_name,
        userId: profile.id,
        isAdmin: activeMembership.is_admin,
        isOwner,
        plan,
        members: members.map(member => ({ id: member.user_id, name: member.full_name, part: formatPart(member.part), grade: currentGrade(member.grade, member.grade_as_of), role: member.is_admin })),
        events: scheduleRows.map(item => ({ id: item.id, date: japanDateKey(item.starts_at), time: item.starts_time_set === false ? '' : toJapanTime(item.starts_at), endTime: item.ends_at ? toJapanTime(item.ends_at) : '', title: item.title, place: item.location, detail: item.content, items: scheduleItemRows.filter(row => row.schedule_id === item.id).map(row => ({ id: row.id, title: row.title, start: (row.start_time || '').slice(0, 5), end: (row.end_time || '').slice(0, 5) })) })),
        requests: reportsForView.map(item => ({ id: item.id, dbStatus: item.status, type: reportKindLabel(item.kind), kind: item.kind, title: item.title, body: [item.reason, item.arrival_at ? `${item.kind === 'early_leave' ? '早退予定' : '到着予定'} ${item.arrival_at.slice(0,5)}` : ''].filter(Boolean).join(' · '), name: members.find(member => member.user_id === item.reporter_id)?.full_name || '部員', date: item.report_date, status: reportStatusLabel(item.status), createdAt: item.created_at || null, updatedAt: item.updated_at || null, photoPath: item.photo_url, photoUrl: item.photoUrl })),
        absences: reports.filter(item => isAttendanceReportKind(item.kind)).map(item => {
          const isEarlyLeave = item.kind === 'early_leave';
          const isLate = !isEarlyLeave && (Boolean(item.arrival_at) || String(item.title || '').includes('遅刻'));
          const typeLabel = isEarlyLeave ? '早退' : isLate ? '遅刻' : '欠席';
          const timeLabel = item.arrival_at ? `${isEarlyLeave ? '早退予定' : '到着予定'} ${item.arrival_at.slice(0,5)}` : '';
          return { id: item.id, reporterId: item.reporter_id, name: members.find(member => member.user_id === item.reporter_id)?.full_name || '部員', title: item.title || '', kind: item.kind, typeLabel, isLate, isEarlyLeave, arrivalAt: item.arrival_at || null, status: item.status || '', createdAt: item.created_at || '', detail: [item.reason, timeLabel].filter(Boolean).join(' · ') || typeLabel, date: item.report_date };
        }),
        songs: songRows.map(item => ({ id: item.id, title: item.title, byline: [item.composer, item.arranger && `${item.arranger} 編曲`].filter(Boolean).join(' / '), sortKey: item.sort_reading, drive: item.drive_url, youtube: item.youtube_url, audioKey: item.audio_file_path })),
        notices: announcementRows
          .map(item => ({ id: item.id, title: item.title, body: item.body, date: japanDateKey(item.created_at), mark: '♪', authorId: item.author_id || null, recipientIds: Array.isArray(item.recipient_ids) ? item.recipient_ids : [] }))
          .filter(item => !item.recipientIds.length || item.recipientIds.includes(profile.id)), /* privacy-v2 */
        theme: settingsData ? { page: settingsData.theme_page, ink: settingsData.theme_ink, font: settingsData.theme_font } : { page: '#f3f5ef', ink: '#19332f', font: 'DM Sans' },
        equipmentItems: equipmentItemRows,
        equipmentLoans: equipmentLoanRows,
        equipmentLedger: equipmentLedgerRows,
        lost: { title: '落とし物の報告はありません', body: '', image: '', date: dayKey(new Date()) }
      };
      const lostReport = reportsForView.find(item => item.kind === 'lost_found' && item.status !== 'rejected');
      if (lostReport) {
        data.lost = { title: lostReport.title, body: lostReport.reason, image: lostReport.photoUrl, date: lostReport.report_date };
      }
      if (sequence !== loadSequence) return;
      authMessage = '';
      saveCachedWorkspace();
      subscribeToWorkspace(schoolId);
      render();
      if (!demoActive && !coachmark.active && data.isOwner && user.user_metadata?.registration_mode === 'create'
        && user.user_metadata?.school_name === data.schoolName
        && user.user_metadata?.club_name === data.clubName
        && !coachmarkIsComplete()) {
        startCoachmark();
      }
      refreshPushState().catch(error => console.warn('Push state check failed', error));
      if (activeMembership.is_admin && user.user_metadata?.registration_mode === 'create') {
        sendOrganizationWelcome(user.id).catch(error => {
          welcomeEmailAttempts.delete(user.id);
          console.error('Organization welcome email failed', error);
          showToast('団体は登録されましたが、案内メールを送信できませんでした。');
        });
      }
    }
    async function sendOrganizationWelcome(userId) {
      if (welcomeEmailAttempts.has(userId)) return;
      welcomeEmailAttempts.add(userId);
      const { error } = await supabaseClient.functions.invoke('send-organization-welcome');
      if (error) {
        welcomeEmailAttempts.delete(userId);
        console.error('Organization welcome email failed', error);
        showToast('団体は登録されましたが、案内メールを送信できませんでした。');
      }
    }
    function subscribeToWorkspace(schoolId) {
      if (realtimeChannel) supabaseClient.removeChannel(realtimeChannel);
      let refreshTimer;
      const refresh = () => {
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(() => {
          if (currentSession?.user) loadWorkspace(currentSession.user).catch(handleWorkspaceError);
        }, 180);
      };
      const channel = supabaseClient.channel(`school:${schoolId}`);
      for (const table of ['profiles', 'schedules', 'reports', 'songs', 'announcements', 'club_settings', 'equipment_items', 'equipment_loans', 'equipment_ledger', 'schedule_items']) {
        channel.on('postgres_changes', { event: '*', schema: 'public', table, filter: `school_id=eq.${schoolId}` }, refresh);
      }
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'school_memberships', filter: `user_id=eq.${currentSession.user.id}` }, refresh);
      channel.on('postgres_changes', { event: '*', schema: 'public', table: 'schools', filter: `id=eq.${schoolId}` }, refresh);
      realtimeChannel = channel.subscribe(status => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') showToast('Realtime接続を再試行しています');
      });
    }
    const TUTTI_GUIDE_URL = "https://romantic-search-074.notion.site/Tutti-4276e23430d980e68453f152e8a993a6?source=copy_link";
    const guideLinkMarkup = () => `<a class="guide-link" href="${TUTTI_GUIDE_URL}" target="_blank" rel="noopener noreferrer">📖 使い方ガイド＆お問い合わせ</a>`;
    function openRegistrationPolicy() {
      privacyPolicyModalOpen = true;
      openModal('プライバシーポリシーの確認', `<iframe class="privacy-policy-frame" id="registrationPrivacyPolicy" src="./privacy.html" title="Tutti プライバシーポリシー"></iframe><p class="privacy-policy-status" id="privacyPolicyStatus" aria-live="polite">本文を末尾までスクロールしてください。</p><button type="button" class="primary-button privacy-policy-done" data-auth-action="policy-done" disabled>読んで同意して閉じる</button>`);
      const closeButton = modal.querySelector('[data-action="close-modal"]');
      if (closeButton) closeButton.hidden = true;
      const frame = document.getElementById('registrationPrivacyPolicy');
      frame.addEventListener('load', () => {
        const status = document.getElementById('privacyPolicyStatus');
        const doneButton = modal.querySelector('[data-auth-action="policy-done"]');
        try {
          const policyDocument = frame.contentDocument;
          if (!policyDocument.querySelector('main.container h1')) throw new Error('Policy content not found');
          const updateReadState = () => {
            const scroller = policyDocument.scrollingElement;
            const readToEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
            doneButton.disabled = !readToEnd;
            status.textContent = readToEnd ? '最後まで確認しました。同意して閉じることができます。' : '本文を末尾までスクロールしてください。';
          };
          frame.contentWindow.addEventListener('scroll', updateReadState);
          updateReadState();
        } catch {
          status.textContent = 'プライバシーポリシーを読み込めませんでした。再読み込みしてお試しください。';
        }
      });
    }
    function renderAuthGate() {
      const signedIn = Boolean(currentSession?.user);
      document.getElementById('authGate').hidden = false;
      const aboutTutti = document.getElementById('aboutTutti');
      if (aboutTutti) aboutTutti.hidden = signedIn;
      if (signedIn && onboardingRequired) {
        const existingProfile = Boolean(onboardingProfile);
        const showMemberDetails = existingProfile && !onboardingProfile.is_admin;
        const groupFields = existingProfile ? '' : `<fieldset class="field full" style="border:0;padding:0;margin:0"><legend class="field" style="margin-bottom:7px">登録方法</legend><div class="auth-mode-options"><label class="auth-mode-option"><input type="radio" name="onboardingMode" value="create" checked required><span>部活・団体を新しく登録する（管理者アカウント）</span></label><label class="auth-mode-option"><input type="radio" name="onboardingMode" value="join" required><span>既存の部活に参加する（一般部員アカウント）</span></label></div></fieldset><div class="field full" id="onboardingCreateFields"><label for="onboardingSchoolName">学校名</label><input id="onboardingSchoolName" name="schoolName" autocomplete="organization" placeholder="例：青葉高校" required></div><div class="field full" id="onboardingClubFields"><label for="onboardingClubName">部活・団体名</label><input id="onboardingClubName" name="clubName" placeholder="例：吹奏楽部" required></div><div class="field full" id="onboardingJoinFields" hidden><label for="onboardingInviteCode">招待コード</label><input id="onboardingInviteCode" name="inviteCode" minlength="12" maxlength="12" pattern="[A-Fa-f0-9]{12}" autocomplete="off" placeholder="12桁のコード" disabled></div>`;
        const memberFields = `<div class="field full" id="onboardingMemberFields" ${showMemberDetails ? '' : 'hidden'}><div class="field"><label for="onboardingName">ニックネーム・氏名</label><input id="onboardingName" name="fullName" autocomplete="name" maxlength="120" ${showMemberDetails ? 'required' : 'disabled'}></div><div class="field"><label for="onboardingGrade">現在の学年</label><select id="onboardingGrade" name="grade" ${showMemberDetails ? 'required' : 'disabled'}><option value="">学年を選択</option><option value="1">1年生</option><option value="2">2年生</option><option value="3">3年生</option></select></div>${partControlMarkup('onboardingPart', 'パート（任意）', '', { name: 'part' })}</div>`;
        document.getElementById('authStage').innerHTML = `<section class="auth-panel"><div class="brand" style="padding:0"><div class="brand-mark">T</div><div><div class="brand-name">tutti</div><div class="brand-caption">部活の毎日を、ひとつに。</div></div></div><h1>初期設定</h1><p class="auth-message">${existingProfile ? 'プロフィールを完成させてください。' : '認証が完了しました。プロフィールと所属団体を設定してください。'}</p><form id="completeOnboardingForm" class="field-grid">${groupFields}${memberFields}<div class="field full"><button class="primary-button" type="submit">保存してホームへ</button><button type="button" class="secondary-button" data-auth-action="sign-out">ログアウト</button></div></form><div class="auth-error" id="authError"></div></section>`;
        updateA2hsBanner();
        return;
      }
      const registering = authMode === 'signup';
      const title = signedIn ? '部活プロフィールを確認' : registering ? '新規部員登録' : 'Tutti にログイン';
      const message = authMessage || (signedIn ? '所属団体のデータを読み込んでいます。' : registering ? signupType === 'create' ? '団体と管理者アカウントを作成します。' : '招待コードを使って既存の団体に参加します。' : 'メールアドレスとパスワードでログインしてください。');
      const registrationOptions = `<fieldset class="field full" style="border:0;padding:0;margin:0"><legend class="field" style="margin-bottom:7px">登録方法</legend><div class="auth-mode-options"><label class="auth-mode-option"><input type="radio" name="registrationMode" value="create" ${signupType === 'create' ? 'checked' : ''} required><span>部活・団体を新しく登録する（管理者アカウント）</span></label><label class="auth-mode-option"><input type="radio" name="registrationMode" value="join" ${signupType === 'join' ? 'checked' : ''} required><span>既存の部活に参加する（一般部員アカウント）</span></label></div></fieldset>`;
      const organizationFields = '<div class="field full"><label for="authSchoolName">学校名</label><input id="authSchoolName" name="schoolName" autocomplete="organization" placeholder="例：青葉高校" required></div><div class="field full"><label for="authClubName">部活・団体名</label><input id="authClubName" name="clubName" placeholder="例：吹奏楽部" required></div>';
      const memberFields = `<div class="field"><label for="authGrade">現在の学年</label><select id="authGrade" name="grade" required><option value="">学年を選択</option><option value="1">1年生</option><option value="2">2年生</option><option value="3">3年生</option></select></div>${partControlMarkup('authPartPrimary', 'メインパート', '', { name: 'partPrimary', required: true })}${partControlMarkup('authPartSecondary', 'サブパート（任意）', '', { name: 'partSecondary' })}<div class="field full"><label for="authInviteCode">招待コード</label><input id="authInviteCode" name="inviteCode" autocomplete="off" autocapitalize="characters" minlength="12" maxlength="12" pattern="[A-Fa-f0-9]{12}" placeholder="12桁のコード" required></div><div class="field full"><label for="authFullName">氏名</label><input id="authFullName" name="fullName" autocomplete="name" required></div>`;
      const signupFields = registering ? `${registrationOptions}${signupType === 'create' ? organizationFields : memberFields}` : '';
      if (!signedIn && pendingOtpEmail) {
        document.getElementById('authStage').innerHTML = `<section class="auth-panel"><div class="brand" style="padding:0"><div class="brand-mark">T</div><div><div class="brand-name">tutti</div><div class="brand-caption">部活の毎日を、ひとつに。</div></div></div><h1>メールで認証</h1><p class="auth-message">${escapeHtml(pendingOtpEmail)} に認証コードを送信しました。メール内のリンクでも認証できます。</p><form id="otpForm" class="field-grid"><div class="field full"><label for="authOtp">認証コード</label><input id="authOtp" name="token" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" required></div><div class="field full"><button class="primary-button" type="submit">認証して続ける</button></div></form><button type="button" class="secondary-button" data-auth-action="email-otp">認証メールを再送信</button><button type="button" class="secondary-button" data-auth-action="cancel-confirmation">ログイン画面に戻る</button><div class="auth-error" id="authError"></div></section>`;
        return;
      }
      if (!signedIn && pendingConfirmationEmail) {
        document.getElementById('authStage').innerHTML = `<section class="auth-panel"><div class="brand" style="padding:0"><div class="brand-mark">T</div><div><div class="brand-name">tutti</div><div class="brand-caption">部活の毎日を、ひとつに。</div></div></div><h1>メールアドレスの確認</h1><p class="auth-message">${escapeHtml(pendingConfirmationEmail)} に確認メールを送信しました。メール内のリンクをクリックして登録を完了してください。</p><button class="secondary-button" style="width:100%;margin-top:9px" data-auth-action="cancel-confirmation">ログイン画面に戻る</button></section>`;
        return;
      }
      const signedInActions = '<button class="secondary-button" data-auth-action="sign-out">ログアウト</button>';
      const authProviderButtons = '<div class="auth-provider-buttons"><button type="button" class="auth-provider-button" data-auth-action="google-auth"><span class="auth-provider-mark google" aria-hidden="true">G</span>Googleでログイン</button><button type="button" class="auth-provider-button" data-auth-action="microsoft-auth"><span class="auth-provider-mark microsoft" aria-hidden="true">M</span>Microsoftでログイン</button></div><div class="auth-divider">またはメールアドレス</div>';
      const authForm = `<form id="authForm" class="field-grid">${signupFields}<div class="field full"><label for="authEmail">メールアドレス</label><input id="authEmail" name="email" type="email" autocomplete="email" placeholder="メールアドレスを入力" required></div><div class="field full"><label for="authPassword">パスワード</label><input id="authPassword" name="password" type="password" autocomplete="${registering ? 'new-password' : 'current-password'}" minlength="6" required></div><div class="field full"><button class="primary-button" type="submit">${registering ? '登録する' : 'ログイン'}</button></div></form><button type="button" class="secondary-button" style="width:100%;margin-top:9px" data-auth-action="email-otp">メールにワンタイムコードを送信</button><button class="secondary-button" style="width:100%;margin-top:9px" data-auth-action="toggle-mode">${registering ? 'ログイン画面に戻る' : '新規部員登録'}</button>${registering ? '' : '<button type="button" class="demo-button" data-auth-action="start-demo">▶　デモ画面を試す（登録不要）</button><p class="demo-hint">架空の部活データで、そのまま体験できます</p>'}`;
      document.getElementById('authStage').innerHTML = `<section class="auth-panel"><div class="brand" style="padding:0"><div class="brand-mark">T</div><div><div class="brand-name">tutti</div><div class="brand-caption">部活の毎日を、ひとつに。</div></div></div><h1>${title}</h1><p class="auth-message">${escapeHtml(message)}</p>${signedIn ? signedInActions : `${authProviderButtons}${registering && signupType === 'create' ? '<div class="create-tip"><strong>はじめに：</strong>顧問の先生や代表者が、まず<strong>部活専用のGoogleアカウント（Gmailアドレス）</strong>を新しく取得し、そのアドレスで登録してください。登録後、ホーム画面下部の<strong>招待コード（リンク）</strong>をLINEグループ等に送れば、部員が参加できます。</div>' : ''}${authForm}`}<div class="auth-error" id="authError"></div>${signedIn ? '' : `<p class="guide-row">${guideLinkMarkup()}</p>`}</section>`;
      const authEmailInput = document.getElementById('authEmail');
      if (authEmailInput) authEmailInput.placeholder = registering && signupType === 'create' ? '組織用メールアドレスを入力' : 'メールアドレスを入力';
      const inviteInput = document.getElementById('authInviteCode');
      if (registering && signupType === 'join' && inviteInput && validInvitationCodeFromUrl) inviteInput.value = validInvitationCodeFromUrl;
      if (registering && !privacyPolicyAccepted && !privacyPolicyModalOpen) openRegistrationPolicy();
    }
    function handleWorkspaceError(error) {
      console.error('Supabase workspace load failed', error);
      authMessage = 'Supabaseからデータを取得できませんでした。SQLの適用状態と接続設定を確認してください。';
      if (!data.schoolId) currentProfile = null;
      render();
    }
    /* ===== 部活専用アカウントへの移行案内 ===== */
    const migrationShown = new Set();
    async function claimSchoolTransfer() {
      if (demoActive) return null;
      try {
        const { data: result, error } = await realSupabaseClient.rpc('claim_school_transfer');
        return error ? null : result;
      } catch { return null; }
    }
    async function maybeShowMigrationNotice() {
      if (demoActive || !data.isOwner || !data.schoolId || migrationShown.has(data.schoolId)) return;
      try { if (sessionStorage.getItem('tutti.migrationLater.' + data.schoolId) === '1') return; } catch {}
      try {
        const { data: info, error } = await realSupabaseClient.rpc('get_migration_notice', { p_school_id: data.schoolId });
        if (error || !info || !info.needed) return;
        migrationShown.add(data.schoolId);
        openMigrationModal(info);
      } catch {}
    }
    function openMigrationModal(info) {
      const pending = info.pending_email ? `<div class="migrate-box">移行の受付済み：<strong>${escapeHtml(info.pending_email)}</strong><br>新しいアカウントでの手続きがまだ完了していません。下の手順を新アカウントで行ってください。</div>` : '';
      openModal('【重要】部活専用アカウントへの移行のお願い', `<div class="migrate">
        <p>いつも『Tutti』をご利用いただきありがとうございます（<strong>来年3月末まで完全無料の試用期間中</strong>です！）。<br>安全な引き継ぎや管理のため、今後は「部活専用のGmailアドレス」での運用をお願いしております。</p>
        ${pending}
        <details class="migrate-how" open>
          <summary>📧 部活専用Gmailアドレスの作り方</summary>
          <ol>
            <li>Googleの新規アカウント作成ページを開く</li>
            <li>個人の名前ではなく、部活名がわかる名前（例：<code>〇〇高校吹奏楽部</code> や <code>school.brass@gmail.com</code> など）でアカウントを作成する</li>
            <li>発行されたアドレスとパスワードを、代々引き継げるように部内で大切に保管する！</li>
          </ol>
          <a href="https://accounts.google.com/signup" target="_blank" rel="noopener noreferrer">Googleアカウント作成ページを開く ↗</a>
        </details>
        <form id="migrateForm" class="field-grid">
          <div class="field full"><label for="migrateEmail">新しい部活専用メールアドレス</label><input id="migrateEmail" type="email" autocomplete="off" placeholder="school.brass@gmail.com" required></div>
          <div class="field full"><button class="primary-button" type="submit">このアドレスへ移行する</button></div>
        </form>
        <div id="migrateResult"></div>
        <div class="migrate-actions">
          <button type="button" class="secondary-button" data-migrate="later">あとで（次回ログイン時にまた表示します）</button>
          <button type="button" class="secondary-button" data-migrate="done">すでに部活専用アカウントで運用しています</button>
        </div>
      </div>`);
    }
    document.addEventListener('submit', async event => {
      if (!event.target || event.target.id !== 'migrateForm') return;
      event.preventDefault(); event.stopImmediatePropagation();
      const button = event.target.querySelector('button[type="submit"]');
      const result = document.getElementById('migrateResult');
      const email = document.getElementById('migrateEmail').value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { result.innerHTML = '<div class="migrate-box">メールアドレスの形式を確認してください。</div>'; return; }
      if (email === (currentSession?.user?.email || '').toLowerCase()) { result.innerHTML = '<div class="migrate-box">今ログインしているアドレスとは別の、新しいアドレスを入力してください。</div>'; return; }
      button.disabled = true;
      try {
        const { data: res, error } = await realSupabaseClient.rpc('request_owner_transfer', { p_school_id: data.schoolId, p_email: email });
        if (error) throw error;
        event.target.hidden = true;
        if (res && res.status === 'transferred') {
          result.innerHTML = `<div class="migrate-box"><strong>✅ 移行が完了しました。</strong><br><strong>${escapeHtml(email)}</strong> でログインすると、これまで通りの組織データ・設定でそのまま使えます。</div>`;
        } else {
          result.innerHTML = `<div class="migrate-box"><strong>✅ 移行を受け付けました。</strong> あと一歩です。<br>
            ① 新しいアドレス <strong>${escapeHtml(email)}</strong> で Tutti を開き、「新規登録」→「既存の部活に参加する」を選ぶ<br>
            ② 招待コード <span class="migrate-code">${escapeHtml(data.inviteCode || '')}</span> を入力して登録する<br>
            ③ 登録後にログインすると、自動で組織アカウント（管理者）が引き継がれます。</div>`;
        }
      } catch (error) {
        const message = String(error?.message || '');
        result.innerHTML = `<div class="migrate-box">${message.includes('same account') ? '今ログインしているアドレスとは別のアドレスを入力してください。' : message.includes('invalid email') ? 'メールアドレスの形式を確認してください。' : message.includes('not allowed') ? 'この操作は組織アカウントでのみ行えます。' : '移行の受付に失敗しました。（SQLの設定が済んでいるか確認してください）'}</div>`;
        button.disabled = false;
      }
    }, true);
    document.addEventListener('click', async event => {
      const target = event.target.closest && event.target.closest('[data-migrate]');
      if (!target) return;
      if (target.dataset.migrate === 'later') {
        try { sessionStorage.setItem('tutti.migrationLater.' + data.schoolId, '1'); } catch {}
        closeModal();
      } else if (target.dataset.migrate === 'done') {
        try {
          const { error } = await realSupabaseClient.rpc('acknowledge_dedicated_account', { p_school_id: data.schoolId });
          if (error) throw error;
          closeModal(); showToast('ありがとうございます。今後この案内は表示されません');
        } catch { showToast('保存に失敗しました。時間をおいて再度お試しください'); }
      }
    });
    async function applySession(session) {
      const previousUserId = currentSession?.user?.id;
      const userId = session?.user?.id;
      const sameUser = Boolean(userId && previousUserId === userId);
      if (sameUser) {
        currentSession = session;
        if (sessionLoadUserId === userId && sessionLoadPromise) return sessionLoadPromise;
        sessionLoadUserId = userId;
        const refreshPromise = loadWorkspace(session.user).catch(handleWorkspaceError);
        sessionLoadPromise = refreshPromise;
        try { await refreshPromise; }
        finally {
          if (sessionLoadPromise === refreshPromise) {
            sessionLoadPromise = null;
            sessionLoadUserId = null;
          }
        }
        return;
      }
      currentSession = session;
      if (session?.user) {
        pendingConfirmationEmail = '';
        pendingOtpEmail = '';
        authRequestInProgress = false;
        onboardingRequired = false;
        onboardingProfile = null;
      }
      if (realtimeChannel) { supabaseClient.removeChannel(realtimeChannel); realtimeChannel = null; }
      if (!session?.user) {
        stopTunerMic();
        if (tunerState.referenceOscillator) { try { tunerState.referenceOscillator.stop(); } catch {} tunerState.referenceOscillator = null; }
        stopMetronome();
        if (previousUserId) { try { localStorage.removeItem(cachedWorkspaceKey(previousUserId)); } catch {} }
        currentProfile = null;
        loadSequence++;
        sessionLoadUserId = null;
        sessionLoadPromise = null;
        data = emptyWorkspace();
        migrationShown.clear();
        authMode = 'signin';
        authMessage = '';
        onboardingRequired = false;
        onboardingProfile = null;
        render();
        return;
      }
      if (!sameUser) {
        if (previousUserId) {
          stopTunerMic();
          if (tunerState.referenceOscillator) { try { tunerState.referenceOscillator.stop(); } catch {} tunerState.referenceOscillator = null; }
          stopMetronome();
        }
        currentProfile = null;
        loadSequence++;
        data = emptyWorkspace();
        const cached = readCachedWorkspace(userId);
        if (cached) {
          data = { ...data, ...cached, theme: cached.theme || data.theme };
          currentProfile = { id: userId, school_id: cached.schoolId, full_name: cached.userName, is_admin: cached.isAdmin, is_onboarded: true };
          onboardingRequired = false;
          onboardingProfile = null;
          authMessage = '';
        } else {
          authMessage = '所属団体のデータを読み込んでいます。';
        }
        ensureWorkspaceData();
        render();
      }
      sessionLoadUserId = userId;
      const initialLoadPromise = (async () => {
        const claimed = await claimSchoolTransfer();
        try { await loadWorkspace(session.user); } catch (error) { handleWorkspaceError(error); }
        if (claimed && claimed.status === 'claimed') showToast('部活専用アカウントへの移行が完了しました');
        maybeShowMigrationNotice();
      })();
      sessionLoadPromise = initialLoadPromise;
      try { await initialLoadPromise; }
      finally {
        if (sessionLoadPromise === initialLoadPromise) {
          sessionLoadPromise = null;
          sessionLoadUserId = null;
        }
      }
    }
    const setActiveNav = page => {
      const tabPage = { library: 'activity', equipment: 'activity', equipmentLedger: 'activity', tuner: 'activity', admin: 'settings' };
      document.querySelectorAll('.bottom-nav-item[data-page]').forEach(item => item.classList.toggle('active', item.dataset.page === (tabPage[page] || page)));
      const labels = { home: 'ホーム', calendar: 'カレンダー', library: '楽譜・音源', equipment: '備品貸出', equipmentLedger: '楽器・備品台帳', tuner: 'チューナー・メトロノーム', activity: '活動・備品', settings: '設定・管理', admin: '管理者画面' };
      document.getElementById('crumbTitle').textContent = labels[page] || 'ホーム';
    };
    /* ===== アクセス数のカウント（Tutti全体 / デモ画面） ===== */
    const ACCESS_VIEWER_EMAIL = 'sachi.re.ko@gmail.com';
    function recordAccess(kind) {
      Promise.resolve(realSupabaseClient.rpc('record_access', { p_kind: kind })).then(result => {
        if (result && result.error) console.warn('record_access failed', result.error.message);
      }).catch(() => {});
    }
    (function trackSiteVisit() {
      let already = false;
      try { already = sessionStorage.getItem('tutti.visitCounted') === '1'; sessionStorage.setItem('tutti.visitCounted', '1'); } catch {}
      if (!already) recordAccess('total');
    })();
    const canSeeAccessStats = () => (currentSession?.user?.email || '').toLowerCase() === ACCESS_VIEWER_EMAIL;
    const accessStatsPanelMarkup = () => canSeeAccessStats() ? '<section class="panel" id="accessStatsPanel" style="margin-top:16px"><div class="panel-head"><div><div class="panel-title">アクセス数</div><div class="panel-note">累計と直近7日間の増加数</div></div></div><div class="panel-body"><div class="empty-state">読み込み中…</div></div></section>' : '';
    async function loadAccessStats() {
      if (!document.querySelector('#accessStatsPanel .panel-body')) return;
      const { data: rows, error } = await realSupabaseClient.rpc('get_access_stats');
      const box = document.querySelector('#accessStatsPanel .panel-body');
      if (!box) return;
      if (error) { box.innerHTML = '<div class="empty-state">アクセス数を取得できませんでした。（SQLの設定が必要です）</div>'; return; }
      const map = Object.fromEntries((rows || []).map(row => [row.key, Number(row.count)]));
      const fmt = n => (n || 0).toLocaleString('ja-JP');
      const row = (label, total, week, unit) => `<div class="access-stats-row"><span>${label}</span><span><strong>${fmt(total)}</strong> ${unit}　<span class="recipient-meta">直近7日 +${fmt(week)}</span></span></div>`;
      box.innerHTML = /* stats-v3 */ row('Tutti全体へのアクセス', map.total, map.total_7d, '回') + row('デモ画面へのアクセス', map.demo, map.demo_7d, '回') + row('登録されている団体数', map.schools_total, map.schools_7d, '団体') + row('登録されている部員数', map.members_total, map.members_7d, '人');
    }
    function render() {
      ensureWorkspaceData();
      setTheme();
      content.classList.toggle('tool-content', activePage === 'tuner');
      if (!currentSession?.user || !currentProfile) {
        renderAuthGate();
        updateA2hsBanner();
        return;
      }
      document.getElementById('authGate').hidden = true;
      updateA2hsBanner();
      setActiveNav(activePage);
      document.getElementById('topDate').textContent = new Intl.DateTimeFormat('ja-JP', { year:'numeric', month:'long', day:'numeric', weekday:'short' }).format(new Date());
      const pendingCount = data.requests.filter(item => !isAttendanceReportKind(item.kind) && item.status === '確認待ち').length;
      const settingsBadge = document.getElementById('settingsBadge');
      settingsBadge.hidden = !data.isAdmin || pendingCount === 0;
      settingsBadge.textContent = pendingCount > 99 ? '99+' : String(pendingCount);
      if (activePage === 'home') renderHome();
      if (activePage === 'calendar') renderCalendar();
      if (activePage === 'library') renderLibrary();
      if (activePage === 'equipment') renderEquipment();
      if (activePage === 'equipmentLedger') renderEquipmentLedger();
      if (activePage === 'activity') renderActivityHub();
      if (activePage === 'tuner') renderTunerTool();
      if (activePage === 'settings') renderSettings();
      if (activePage === 'admin') data.isAdmin ? renderAdmin() : (activePage = 'home', render());
    }
    function renderHome() {
      ensureWorkspaceData();
      const todayKey = dayKey(new Date());
      const todayEvents = data.events.filter(event => event.date === todayKey);
      const todayAbsences = data.absences.filter(item => item.date === todayKey);
      const attendance = buildTodayAttendance(todayAbsences);
      const presentCount = attendance.filter(item => !['late', 'absent', 'early_left'].includes(item.status)).length;
      const loanedCount = data.equipmentLoans.reduce((sum, loan) => sum + loan.quantity, 0);
      content.innerHTML = `
        <div class="welcome-row"><div><div class="eyebrow">${escapeHtml(dateLabel(todayKey))}</div><h1>${japanGreeting()}、${escapeHtml(data.userName)}さん</h1><div class="subheading">${escapeHtml(data.schoolName)} · ${escapeHtml(data.clubName)}</div></div></div>
        <div class="grid stats-grid">
          <button type="button" class="stat-card attendance-stat-card" data-action="show-attendance" aria-label="今日の部員名簿を表示"><div class="stat-top">今日の部員 <span class="stat-symbol">♧</span></div><div class="stat-number"><span id="homeAttendanceCount">${presentCount}</span><span style="font-size:13px;font-weight:500"> / ${data.members.length}</span></div><div class="stat-foot">出席予定を含む・名簿を見る</div></button>
          <div class="stat-card"><div class="stat-top">今日の欠席・遅刻・早退 <span class="stat-symbol" style="background:#fff0e9;color:#b56a4c">◷</span></div><div class="stat-number">${todayAbsences.length}<span style="font-size:13px;font-weight:500"> 名</span></div><div class="stat-foot">事前連絡を含む</div></div>
          <div class="stat-card"><div class="stat-top">貸出中の備品 <span class="stat-symbol" style="background:#fff5da;color:#9a782c">♩</span></div><div class="stat-number">${loanedCount}<span style="font-size:13px;font-weight:500"> 点</span></div><div class="stat-foot">${data.equipmentItems.length}種類の備品</div></div>
          <div class="stat-card"><div class="stat-top">未確認の連絡 <span class="stat-symbol" style="background:#fcece8;color:#b75f4c">✉</span></div><div class="stat-number">${data.requests.filter(item => !isAttendanceReportKind(item.kind) && item.status === '確認待ち').length}<span style="font-size:13px;font-weight:500"> 件</span></div><div class="stat-foot">運営チームが確認します</div></div>
        </div>
        <div class="grid home-grid">
          <div class="stack">
            <section class="panel"><div class="panel-head"><div><div class="panel-title">本日の練習</div><div class="panel-note">みんなで合わせる時間</div></div><button class="quiet-button" data-page="calendar">カレンダー →</button></div><div class="panel-body">${todayEvents.length ? todayEvents.map(event => practiceCardMarkup(event)).join('') : '<div class="empty-state">今日は練習予定がありません。</div>'}</div></section>
            <section class="panel"><div class="panel-head"><div><div class="panel-title">全体連絡</div><div class="panel-note">部員みんなへのお知らせ</div></div><span class="panel-note">${data.notices.length}件</span></div><div class="panel-body">${data.notices.length ? data.notices.slice(0,3).map(item => `<div class="announcement${item.recipientIds.length ? ' is-private' : ''}"><div class="announcement-mark">${escapeHtml(item.mark || '♪')}</div><div><div class="announcement-head"><div class="announcement-title">${escapeHtml(item.title)}</div>${data.isAdmin ? noticeMenu(item) : ''}</div>${privateBadge(item)}<div class="announcement-copy">${announcementBodyMarkup(item.body)}</div><div class="announcement-date">${escapeHtml(dateLabel(item.date))}</div></div></div>`).join('') : '<div class="empty-state">新しい連絡はありません。</div>'}</div></section>
            <section class="panel"><div class="panel-head"><div><div class="panel-title">今日の欠席・遅刻・早退</div><div class="panel-note">事前に届いた連絡</div></div><button class="quiet-button" data-page="calendar">履歴を見る →</button></div><div class="panel-body">${todayAbsences.length ? `<div class="person-list">${todayAbsences.map(item => `<div class="person-row"><div class="mini-avatar">${escapeHtml(initials(item.name))}</div><div class="person-info"><div class="person-name">${escapeHtml(item.name)} · ${escapeHtml(item.typeLabel)}</div><div class="person-detail">${escapeHtml(item.detail)}</div></div><span class="attendance-badge ${item.isEarlyLeave ? 'early-leave' : item.isLate ? 'late' : 'absent'}">${escapeHtml(item.typeLabel)}</span></div>`).join('')}</div>` : '<div class="empty-state">欠席・遅刻・早退の連絡はありません。</div>'}</div></section>
          </div>
          <div class="stack">
            ${renderPushPanel()}
            <section class="panel"><div class="panel-head"><div><div class="panel-title">落とし物のお知らせ</div><div class="panel-note">心当たりはありませんか？</div></div><button class="quiet-button" data-form="lost">報告する</button></div><div class="panel-body"><div class="lost-feature"><img class="lost-image" src="${escapeHtml(data.lost.image)}" alt="${escapeHtml(data.lost.title)}" onerror="this.src='https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=440&q=80'"><div><div class="lost-title">${escapeHtml(data.lost.title)}</div><div class="lost-copy">${escapeHtml(data.lost.body)}</div><div class="lost-date">${escapeHtml(dateLabel(data.lost.date))}</div></div></div></div></section>
            <section class="panel"><div class="panel-head"><div><div class="panel-title">今週の予定</div><div class="panel-note">次の合奏まであと少し</div></div></div><div class="panel-body">${data.events.filter(item => item.date >= todayKey).slice(0,3).map(item => `<div class="detail-row"><div class="detail-time">${escapeHtml(new Date(`${item.date}T12:00:00`).getDate())}日</div><div class="person-info"><div class="person-name">${escapeHtml(item.title)}</div><div class="person-detail">${escapeHtml([timeRangeLabel(item.time, item.endTime), item.place].filter(Boolean).join(' · '))}</div></div></div>`).join('') || '<div class="empty-state">予定はありません。</div>'}</div></section>
            <section class="panel"><div class="panel-head"><div><div class="panel-title">部員招待コード</div><div class="panel-note">このコードを共有すると部員が参加できます</div></div></div><div class="panel-body"><div class="invite-code">${escapeHtml(data.inviteCode || '未設定')}</div>${data.inviteCode ? '<button class="secondary-button" style="margin-top:10px" data-action="copy-invite-code">コードをコピー</button>' : ''}</div></section>
          </div>
        </div>${accessStatsPanelMarkup()}`;
      if (canSeeAccessStats()) loadAccessStats().catch(() => {});
    }
    window.setInterval(() => {
      if (activePage !== 'home' || !currentSession?.user) return;
      const todayKey = dayKey(new Date());
      const attendance = buildTodayAttendance(data.absences.filter(item => item.date === todayKey));
      const count = document.getElementById('homeAttendanceCount');
      if (count) count.textContent = String(attendance.filter(item => !['late', 'absent', 'early_left'].includes(item.status)).length);
      renderTodayAttendanceRoster();
    }, 30000);
    function renderCalendar() {
      const year = calendarDate.getFullYear(), month = calendarDate.getMonth();
      const first = new Date(year, month, 1), start = new Date(year, month, 1-first.getDay());
      const cells = Array.from({ length: 42 }, (_, index) => { const date = new Date(start); date.setDate(start.getDate()+index); return date; });
      const weekdays = ['日','月','火','水','木','金','土'];
      const dayCells = cells.map(date => {
        const key = dayKey(date), isCurrent = date.getMonth() === month;
        const events = data.events.filter(item => item.date === key);
        const absences = data.absences.filter(item => item.date === key);
        const earlyLeaveCount = absences.filter(item => item.isEarlyLeave).length;
        const lateCount = absences.filter(item => !item.isEarlyLeave && item.isLate).length;
        const absenceCount = absences.length - earlyLeaveCount - lateCount;
        const attendanceEvents = [
          absenceCount ? `<div class="calendar-event absence">欠席 ${absenceCount}名</div>` : '',
          lateCount ? `<div class="calendar-event late">遅刻 ${lateCount}名</div>` : '',
          earlyLeaveCount ? `<div class="calendar-event early-leave">早退 ${earlyLeaveCount}名</div>` : ''
        ].join('');
        return `<div class="calendar-day ${isCurrent?'':'outside'} ${selectedDate===key?'selected':''}" data-date="${key}"><div class="calendar-number">${date.getDate()}</div>${events.slice(0,1).map(item => `<div class="calendar-event">${escapeHtml(item.title)}</div>`).join('')}${attendanceEvents}</div>`;
      }).join('');
      const dateEvents = data.events.filter(item => item.date === selectedDate);
      const dateAbsences = data.absences.filter(item => item.date === selectedDate);
      content.innerHTML = `<div class="welcome-row"><div><div class="eyebrow">SCHEDULE</div><h1>カレンダー</h1><div class="subheading">練習予定と、部員の出欠を確認できます。</div></div></div>
        <div class="panel calendar"><div class="panel-head"><div class="month-switch"><button class="icon-button" data-month="-1" aria-label="前の月">‹</button><div class="month-title">${year}年 ${month+1}月</div><button class="icon-button" data-month="1" aria-label="次の月">›</button></div><button class="secondary-button" data-month="today">今日</button></div><div class="calendar-grid">${weekdays.map(day => `<div class="calendar-weekday">${day}</div>`).join('')}${dayCells}</div></div>
        <section class="panel calendar-detail"><div class="panel-head"><div><div class="panel-title">${escapeHtml(dateLabel(selectedDate))}の予定と出欠</div><div class="panel-note">${dateEvents.length ? '活動枠をタップすると詳細が開きます' : '過去の履歴・未来の欠席予定も確認できます'}</div></div></div><div class="panel-body">${dateEvents.map(item => expandedEventId === item.id ? practiceCardMarkup(item, { closeId: item.id }) : `<button type="button" class="detail-row event-toggle" data-action="toggle-event" data-id="${escapeHtml(item.id)}"><div class="detail-time">${escapeHtml(item.time || '—')}</div><div class="person-info"><div class="person-name">${escapeHtml(item.title)}</div><div class="person-detail">${escapeHtml([timeRangeLabel(item.time, item.endTime), item.place].filter(Boolean).join(' · '))}${item.items && item.items.length ? ` · タイムテーブル${item.items.length}件` : ''}</div></div><span class="panel-note">›</span></button>`).join('')}${dateAbsences.map(item => `<div class="detail-row"><div class="detail-time">${escapeHtml(item.name.split(' ')[0])}</div><div class="person-info"><div class="person-name">${escapeHtml(item.name)} · ${escapeHtml(item.typeLabel)}</div><div class="person-detail">${escapeHtml(item.detail)}</div></div><span class="attendance-badge ${item.isEarlyLeave ? 'early-leave' : item.isLate ? 'late' : 'absent'}">${escapeHtml(item.typeLabel)}</span></div>`).join('')}${!dateEvents.length&&!dateAbsences.length?'<div class="detail-empty">この日の予定・連絡はありません。</div>':''}</div></section>`;
    }
    // ===== 楽譜ライブラリ：頭文字ごとのカード（A〜Z + その他）=====
    function songGroupKey(item) {
      const raw = String(item.sortKey || item.title || '').normalize('NFKC').replace(/^[^A-Za-z0-9\u3040-\u30ff\u4e00-\u9fff]+/, '');
      const ch = raw.charAt(0).toUpperCase();
      return /^[A-Z]$/.test(ch) ? ch : 'その他';
    }
    function renderSongRow(item, index) {
      return `<div class="song-row"><div class="song-index">${String(index+1).padStart(2,'0')}</div><div><div class="song-title">${escapeHtml(item.title)}</div><div class="song-byline">${escapeHtml(item.byline)}</div></div><div class="song-actions">${item.audioKey?`<button type="button" data-action="play-song" data-id="${escapeHtml(item.id)}" title="音源を再生" aria-label="音源を再生">▶</button>`:''}${safeHref(item.youtube)?`<a href="${escapeHtml(safeHref(item.youtube))}" target="_blank" rel="noopener noreferrer" title="YouTubeで開く" aria-label="YouTubeで開く">↗</a>`:''}${safeHref(item.drive)?`<a href="${escapeHtml(safeHref(item.drive))}" target="_blank" rel="noopener noreferrer" title="Google Driveの楽譜を開く" aria-label="楽譜を開く">楽譜</a>`:''}${data.isAdmin?`<button data-action="edit-song" data-id="${escapeHtml(item.id)}" title="曲を編集">✎</button>`:''}</div></div>`;
    }
    function renderSongGroups(songs) {
      if (!songs.length) return '<section class="panel"><div class="empty-state">曲が見つかりませんでした。</div></section>';
      const groups = new Map();
      songs.forEach(item => { const key = songGroupKey(item); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(item); });
      const order = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'その他'];
      return '<div class="stack">' + order.filter(key => groups.has(key)).map(key => {
        const list = groups.get(key);
        return `<section class="panel song-group"><div class="panel-head"><div><div class="panel-title">${key}</div><div class="panel-note">${list.length}曲</div></div></div><div class="song-list">${list.map((item, index) => renderSongRow(item, index)).join('')}</div></section>`;
      }).join('') + '</div>';
    }
    function renderLibrary(query = '') {
      const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
      const songs = data.songs.filter(item => `${item.title} ${item.byline}`.toLowerCase().includes(query.toLowerCase())).sort((a,b) => collator.compare(a.sortKey || a.title, b.sortKey || b.title));
      content.innerHTML = `<div class="welcome-row"><div><div class="eyebrow">MUSIC LIBRARY</div><h1>楽譜・音源</h1><div class="subheading">部のレパートリーを、いつでも手元に。</div></div>${data.isAdmin?'<button class="primary-button" data-action="add-song">＋　曲を追加</button>':''}</div>
        <div class="page-toolbar"><label class="search-box"><span>⌕</span><input id="songSearch" type="search" placeholder="曲名・作曲者で検索" value="${escapeHtml(query)}"></label><span class="panel-note">${songs.length} 曲 · A–Z順</span></div>
        ${renderSongGroups(songs)}`;
      const search = document.getElementById('songSearch');
      if (search) search.addEventListener('input', event => { const position = event.target.selectionStart; renderLibrary(event.target.value); const next = document.getElementById('songSearch'); next.focus(); next.setSelectionRange(position,position); });
    }
    function renderMemberGroups() {
      const grades = [1, 2, 3, null];
      return grades.map(grade => {
        const gradeMembers = data.members.filter(member => member.grade === grade);
        if (!gradeMembers.length) return '';
        const parts = [...new Set(gradeMembers.map(member => member.part?.split(' / ')[0] || 'パート未設定'))]
          .sort((left, right) => left.localeCompare(right, 'ja'));
        const partGroups = parts.map(part => {
          const members = gradeMembers
            .filter(member => (member.part?.split(' / ')[0] || 'パート未設定') === part)
            .sort((left, right) => left.name.localeCompare(right.name, 'ja'));
          return `<section class="member-part-group"><h4 class="member-part-title">${escapeHtml(part)}</h4>${members.map(member => {
            const index = data.members.indexOf(member);
            return `<div class="member-row"><div class="mini-avatar">${escapeHtml(initials(member.name))}</div><div class="person-info"><div class="person-name">${escapeHtml(member.name)}</div><div class="person-detail">${escapeHtml(member.part || 'パート未設定')}</div></div><div class="member-actions"><button class="switch ${member.role?'on':''}" data-action="member-role" data-index="${index}" aria-label="${escapeHtml(member.name)}の管理者権限"></button><span class="member-role">${member.role?'幹部':'部員'}</span><button class="secondary-button" data-action="edit-member" data-index="${index}">編集</button><button class="danger-button" data-action="delete-member" data-id="${escapeHtml(member.id)}" ${member.id===data.userId?'disabled':''}>団体から外す</button></div></div>`;
          }).join('')}</section>`;
        }).join('');
        return `<section class="member-grade-group"><h3 class="member-grade-title">${gradeLabel(grade)}</h3>${partGroups}</section>`;
      }).join('');
    }
function renderAdmin() {
      ensureNewEventDraftLoaded();
      // 欠席連絡を除外した、確認待ちの件数を計算
      const activeRequests = data.requests.filter(item => !isAttendanceReportKind(item.kind));
      const pendingCount = activeRequests.filter(item => item.status === '確認待ち').length;
      
      const planNames = { free: '無料プラン' };
      const ownerPanel = data.isOwner ? `<section class="panel"><div class="panel-head"><div><div class="panel-title">組織アカウント</div><div class="panel-note">この団体を作成したアカウントにだけ表示されます</div></div></div><div class="panel-body"><div class="person-name">現在のプラン：${escapeHtml(planNames[data.plan] || data.plan)}</div><div class="panel-note" style="margin-top:6px">有料プランのお申し込みやお支払いの管理は、今後このアカウントから行えるようになります。</div></div></section>` : '';
      const memberGroups = renderMemberGroups();
      content.innerHTML = `<div class="welcome-row"><div><div class="eyebrow">CLUB MANAGEMENT</div><h1>管理者画面</h1><div class="subheading">${escapeHtml(data.schoolName)} · ${escapeHtml(data.clubName)}の運営を管理します。</div></div></div>
        <div class="grid admin-grid"><div class="stack">
          
          <!-- 楽器の購入・修理希望パネル -->
          <section class="panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">楽器の購入・修理希望</div>
                <div class="panel-note">確認待ち ${data.requests.filter(item => item.kind === 'purchase_repair' && item.dbStatus === 'pending').length}件</div>
              </div>
            </div>
            <div class="request-list">
              ${data.requests.filter(item => item.kind === 'purchase_repair' && item.dbStatus === 'pending').length ?
                data.requests.filter(item => item.kind === 'purchase_repair' && item.dbStatus === 'pending').map(item => `
                  <div class="request-row">
                    <div>
                      <div class="request-title">${escapeHtml(item.title)}</div>
                      <div class="request-copy">${escapeHtml(item.body)}</div>
                      <div class="request-meta">
                        <span>${escapeHtml(item.name)}</span><span>·</span><span>${escapeHtml(dateLabel(item.date))}</span>
                      </div>
                    </div>
                    <div class="inline-actions">
                      ${item.status==='確認待ち'?`
                        <button class="secondary-button" data-action="request-status" data-id="${item.id}" data-status="対応済み">確認</button>
                        <button class="danger-button" data-action="request-status" data-id="${item.id}" data-status="却下">却下</button>
                      `:''}
                    </div>
                  </div>
                `).join('') : '<div class="empty-state">新しい購入・修理希望はありません。</div>'
              }
            </div>
          </section>

          <!-- 落とし物報告パネル -->
          <section class="panel">
            <div class="panel-head">
              <div>
                <div class="panel-title">落とし物報告</div>
                <div class="panel-note">確認待ち ${data.requests.filter(item => item.kind === 'lost_found' && item.dbStatus === 'pending').length}件</div>
              </div>
            </div>
            <div class="request-list">
              ${data.requests.filter(item => item.kind === 'lost_found' && item.dbStatus === 'pending').length ?
                data.requests.filter(item => item.kind === 'lost_found' && item.dbStatus === 'pending').map(item => `
                  <div class="request-row">
                    <div>
                      <div class="request-title">${escapeHtml(item.title)}</div>
                      <div class="request-copy">${escapeHtml(item.body)}</div>
                      <div class="request-meta">
                        <span>${escapeHtml(item.name)}</span><span>·</span><span>${escapeHtml(dateLabel(item.date))}</span>
                      </div>
                    </div>
                    <div class="inline-actions">
                      <button class="secondary-button" data-action="request-status" data-id="${item.id}" data-status="対応済み">対応済みにする</button>
                    </div>
                  </div>
                `).join('') : '<div class="empty-state">新しい落とし物報告はありません。</div>'
              }
            </div>
          </section>

          <section class="panel"><div class="panel-head"><div><div class="panel-title">部員管理</div><div class="panel-note">学年、パートの順に表示</div></div><span class="panel-note">${data.members.length}名</span></div><div class="panel-body">${memberGroups || '<div class="empty-state">部員はいません。</div>'}</div></section>
          <section class="panel" id="themeColorSection"><div class="panel-head"><div><div class="panel-title">団体の配色・書体</div><div class="panel-note">背景色・文字色・書体を設定します</div></div></div><div class="panel-body"><div class="theme-preview" id="themePreview"><strong>青葉高校 吹奏楽部</strong><span>この団体のテーマプレビュー</span></div><div class="theme-controls"><label class="color-field">背景色 <input type="color" id="themePage" value="${escapeHtml(data.theme.page)}"></label><label class="color-field">文字色 <input type="color" id="themeInk" value="${escapeHtml(data.theme.ink)}"></label></div><div class="theme-help">色選択画面で色相・彩度・明度を調整できます。</div><div class="field" style="margin-top:12px"><label for="themeFont">書体</label><select id="themeFont"><option ${data.theme.font==='DM Sans'?'selected':''}>DM Sans</option><option ${data.theme.font==='Noto Sans JP'?'selected':''}>Noto Sans JP</option></select></div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="primary-button" data-action="save-theme">テーマを保存</button></div></div></section>
        </div><div class="stack">
          ${renderHistoryLauncher()}
          <section class="panel"><div class="panel-head"><div><div class="panel-title">練習予定を作成</div><div class="panel-note">カレンダーとホームに表示</div></div></div><div class="panel-body"><form id="eventForm" class="field-grid"><div id="eventDraftNotice" class="panel-note" style="align-items:center;justify-content:space-between;gap:8px" hidden>${newEventDraftRestored ? '<span>下書きを復元しました</span><button type="button" class="quiet-button" data-action="discard-event-draft">破棄</button>' : ''}</div><div class="field full"><label for="eventDate">日付</label><input id="eventDate" type="date" required value="${escapeHtml(newEventDraft.date)}"></div><div class="field full"><label>活動時間（任意）</label><div id="schedTimes-create"></div></div><div class="field full"><label for="eventTitle">練習内容</label><input id="eventTitle" required placeholder="例：合奏練習" value="${escapeHtml(newEventDraft.title)}"></div><div class="field full"><label for="eventPlace">場所</label><input id="eventPlace" required placeholder="例：音楽室" value="${escapeHtml(newEventDraft.place)}"></div><div class="field full"><label for="eventDetail">詳細</label><input id="eventDetail" placeholder="練習内容など" value="${escapeHtml(newEventDraft.detail)}"></div><div class="field full"><label>タイムテーブル（任意）</label><div id="schedMenus-create"></div><div class="panel-note" style="margin-top:6px">メニューを追加しなければ、これまでどおり活動枠だけが表示されます。</div></div><div class="field full"><button class="primary-button" type="submit">予定を追加</button></div></form></div></section>
          <section class="panel"><div class="panel-head"><div><div class="panel-title">連絡する</div><div class="panel-note">全体または個人あてに送れます</div></div></div><div class="panel-body"><button class="primary-button" type="button" data-action="compose-notice" style="width:100%">連絡する</button></div></section>
          ${ownerPanel}
        </div></div>
        <section class="panel account-delete-panel"><div class="panel-head"><div><div class="panel-title">${data.isOwner ? '組織アカウントを消去' : 'アカウントを消去'}</div><div class="panel-note">取り消すことはできません</div></div></div><div class="panel-body"><p class="account-delete-copy">${data.isOwner ? 'この団体の予定・連絡・楽譜・備品・設定・所属をすべて削除します。この団体だけに所属する部員のアカウントも削除されます。あなたが他団体に所属していない場合は、あなたのアカウントも削除されます。他団体にも所属する人のアカウントと他団体のデータは維持されます。' : 'アカウントとプロフィール、すべての団体への所属が削除されます。団体の予定や連絡など、共有データは残り、あなたの投稿者情報は匿名化されます。管理者である団体に他の管理者がいない場合は、先に別の管理者を設定してください。'}${demoActive ? '<br>デモ画面では実際の削除はできません。' : ''}</p><button type="button" class="danger-button" data-action="start-account-deletion" ${demoActive ? 'disabled' : ''}>${data.isOwner ? '組織と全データを削除する' : 'アカウントを消去する'}</button></div></section>`;


      const previewTitle = content.querySelector('#themePreview strong');
      if (previewTitle) previewTitle.textContent = `${data.schoolName} ${data.clubName}`;
      renderScheduleEditor('create');
}

    const noticeFormFields = `
      <div class="field full"><label for="noticeTitle">タイトル</label><input id="noticeTitle" required placeholder="連絡のタイトル"></div>
      <div class="field full"><label for="noticeBody">内容</label><textarea id="noticeBody" required placeholder="部員への連絡事項"></textarea></div>
      <div class="field full"><label for="noticeFile">ファイルを添付する (任意)</label><input id="noticeFile" type="file" style="margin-top:6px;display:block;"></div>`;
    function openNoticeChoice() {
      openModal('連絡する', `<div class="compose-choice"><button type="button" class="primary-button" data-action="compose-notice-all">全体に送る</button><button type="button" class="secondary-button" data-action="compose-notice-private">個人あてに送る</button></div>`);
    }
    function openNoticeComposer(mode) {
      const isPrivate = mode === 'private';
      const members = data.members.filter(m => m.id !== data.userId);
      const recipients = isPrivate ? `<div class="field full"><label>送り先（複数選択できます）</label>${members.length ? `<label class="recipient-row" style="border:0"><input type="checkbox" id="recipientAll"><span class="recipient-name">全員を選択</span></label><div class="recipient-list">${members.map(m => `<label class="recipient-row"><input type="checkbox" name="noticeRecipient" value="${escapeHtml(m.id)}"><span><span class="recipient-name">${escapeHtml(m.name)}</span> <span class="recipient-meta">${escapeHtml([m.part, m.grade ? m.grade + '年生' : ''].filter(Boolean).join(' · '))}</span></span></label>`).join('')}</div>` : '<div class="empty-state">送れる部員がいません。</div>'}</div>` : '';
      openModal(isPrivate ? '個人あてに送る' : '全体に送る', `<form id="noticeForm" class="field-grid" data-mode="${isPrivate ? 'private' : 'all'}">${recipients}${noticeFormFields}<div class="field full"><button class="primary-button" type="submit">${isPrivate ? '個人あてに送信' : '全体に送信'}</button></div></form>`);
    }
    document.addEventListener('change', event => {
      if (event.target && event.target.id === 'recipientAll') document.querySelectorAll('input[name="noticeRecipient"]').forEach(box => { box.checked = event.target.checked; });
      if (event.target?.matches?.('#themePage, #themeInk')
        && coachmark.active && coachmark.stage === 'theme' && !coachmarkThemeSaveInProgress) {
        const page = document.getElementById('themePage')?.value;
        const ink = document.getElementById('themeInk')?.value;
        if (page !== data.theme.page || ink !== data.theme.ink) saveTheme().catch(showDatabaseError);
      }
    });
    function showToast(message) {
      const toast = document.getElementById('toast'); toast.textContent = message; toast.classList.add('show');
      clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }
    function announcementBodyMarkup(body) {
      return escapeHtml(body).replace(/https?:\/\/[^\s<]+/g, url => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
    }
    function showAnnouncementSubmissionError(error, stage, fileDiagnostics = null) {
      console.error('Announcement submission failed', { stage, ...fileDiagnostics, error });
      const message = String(error?.message || '');
      const status = Number(error?.status || error?.statusCode);
      const code = String(error?.code || error?.statusCode || '').toLowerCase();
      const detail = `${code} ${message}`.toLowerCase();
      if (stage === 'upload') {
        if (code.includes('nosuchbucket') || /bucket not found/.test(detail)) {
          showToast('添付ファイル用ストレージが未設定です。管理者にSupabaseの設定を確認してください。');
        } else if (status === 401 || status === 403 || /row-level security|permission denied|access denied|unauthorized/.test(detail)) {
          showToast('ファイルのアップロード権限がありません。ログイン状態とStorageのRLSポリシーをご確認ください。');
        } else if (status === 413 || /payload too large|entitytoolarge|file size|maximum.*size/.test(detail)) {
          showToast('ファイルのサイズが上限を超えています。サイズを小さくして再度お試しください。');
        } else if (status === 415 || /invalidmimetype|mime|content.?type|unsupported.*type/.test(detail)) {
          showToast('このファイル形式には対応していません。PDFまたは画像を添付してください。');
        } else if (Number.isFinite(status) && status >= 400 && status < 500) {
          showToast(`Supabase Storageにアップロードを拒否されました（HTTP ${status}）。バケット設定をご確認ください。`);
        } else if (Number.isFinite(status) && status >= 500) {
          showToast('Supabase Storageで一時的なエラーが発生しました。時間をおいて再度お試しください。');
        } else if (navigator.onLine === false) {
          showToast('インターネットに接続されていません。接続を確認して再度お試しください。');
        } else if (/failed to fetch|networkerror|load failed|fetch failed/.test(detail) || error?.name === 'StorageUnknownError') {
          showToast('Supabase Storageに接続できません。通信状態またはSupabaseのCORS設定をご確認ください。');
        } else {
          showToast('ファイルのアップロードに失敗しました。再度お試しください。');
        }
        return;
      }
      if (navigator.onLine === false || /failed to fetch|networkerror|load failed|fetch failed/i.test(message)) {
        showToast('通信が不安定です。電波の良いところで再度お試しください。');
        return;
      }
      showToast('連絡を送信できませんでした。入力内容をご確認のうえ、再度お試しください。');
    }
    function openModal(title, body) {
      modalBackdrop.classList.remove('bottom-sheet-open');
      modal.innerHTML = `<div class="modal-head"><div class="modal-title" id="modalTitle">${title}</div><button class="icon-button" data-action="close-modal" aria-label="閉じる">×</button></div><div class="modal-body">${body}</div>`;
      modalBackdrop.classList.add('open');
    }
    function openBottomSheet(title, body) {
      openModal(title, body);
      modalBackdrop.classList.add('bottom-sheet-open');
    }
    function closeModal() { if (privacyPolicyModalOpen) return; modalBackdrop.classList.remove('open', 'bottom-sheet-open'); }
    const VAPID_PUBLIC_KEY = 'BGfiJclLoCvmkqoww9cDmqAaKNfatxK1nOAcV8H0v5ezqdu_iJFAJbfzBJaglac1FSSTXjzHl6E1wNR7wnCfni0';
    let pushState = 'checking';
    let pushSyncedUserId = null;
    const isIosDevice = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandaloneApp = () => window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    function urlBase64ToUint8Array(base64) {
      const padded = (base64 + '='.repeat((4 - base64.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
      const raw = atob(padded);
      return Uint8Array.from(raw, character => character.charCodeAt(0));
    }
    async function registerPushSubscription(subscription) {
      const json = subscription.toJSON();
      const { error } = await supabaseClient.rpc('register_push_subscription', {
        p_endpoint: json.endpoint, p_p256dh: json.keys.p256dh, p_auth_key: json.keys.auth
      });
      if (error) throw error;
    }
    async function refreshPushState() {
      let next;
      if (isIosDevice() && !isStandaloneApp()) next = 'needs-install';
      else if (!pushSupported()) next = 'unsupported';
      else if (Notification.permission === 'denied') next = 'denied';
      else {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.getSubscription();
        next = subscription && Notification.permission === 'granted' ? 'on' : 'off';
        if (next === 'on' && currentSession?.user && pushSyncedUserId !== currentSession.user.id) {
          try {
            await registerPushSubscription(subscription);
            pushSyncedUserId = currentSession.user.id;
          } catch (error) {
            pushSyncedUserId = null;
            console.warn('Push sync failed', error);
          }
        }
      }
      if (next !== pushState) { pushState = next; if (currentSession?.user) render(); }
    }
    async function enablePush() {
      if (demoActive) { showToast('デモ体験中は通知の設定はできません'); return; }
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        pushState = permission === 'denied' ? 'denied' : 'off';
        render(); showToast('通知は許可されませんでした'); return;
      }
      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) });
      }
      await registerPushSubscription(subscription);
      pushSyncedUserId = currentSession.user.id;
      pushState = 'on'; render(); showToast('通知をオンにしました');
    }
    async function disablePush({ quiet = false } = {}) {
      if (demoActive) return;
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const { error } = await supabaseClient.rpc('unregister_push_subscription', { p_endpoint: subscription.endpoint });
        if (error && !quiet) throw error;
        await subscription.unsubscribe();
      }
      pushSyncedUserId = null;
      pushState = Notification.permission === 'denied' ? 'denied' : 'off';
      if (!quiet) { render(); showToast('通知をオフにしました'); }
    }
    function renderPushPanel() {
      const states = {
        on: ['この端末に、全体連絡の通知が届きます。', '<button class="secondary-button" type="button" data-action="disable-push">通知をオフにする</button>'],
        off: ['全体連絡が投稿されたとき、この端末にお知らせします。', '<button class="primary-button" type="button" data-action="enable-push">通知をオンにする</button>'],
        denied: ['通知がブロックされています。ブラウザ（または端末）の設定で、このサイトの通知を許可してください。', ''],
        'needs-install': ['iPhone・iPadでは、共有ボタンから「ホーム画面に追加」して、そのアイコンから開くと通知を使えます。', ''],
        unsupported: ['このブラウザは通知に対応していません。', ''],
        checking: ['通知の状態を確認しています。', '']
      };
      const [note, button] = states[pushState] || states.checking;
      return `<section class="panel"><div class="panel-head"><div><div class="panel-title">通知</div><div class="panel-note">全体連絡のお知らせ</div></div></div><div class="panel-body"><div class="panel-note" style="margin-bottom:10px">${note}</div>${button}</div></section>`;
    }
    async function sendAnnouncementPush(announcementId) {
      const { data: result, error } = await supabaseClient.functions.invoke('send-announcement-push', { body: { announcementId } });
      if (error) throw error;
      return result;
    }
    // 履歴ボタンの色: 背景色の明度を下げる。ただし背景がもともと暗い(明度がしきい値より低い)ときは、逆に上げる。
    const HISTORY_LIGHTNESS_THRESHOLD = 0.35;
    const HISTORY_LIGHTNESS_STEP = 0.18;
    function hexToHsl(hex) {
      const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
      let h = 0, s = 0;
      if (d) {
        s = d / (1 - Math.abs(2 * l - 1));
        if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
        h = (h * 60 + 360) % 360;
      }
      return [h, s, l];
    }
    function hslToHex(h, s, l) {
      const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
      const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
      return '#' + [r, g, b].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
    }
    function hexLuminance(hex) {
      const channel = i => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
      return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
    }
    const hexContrast = (a, b) => { const [hi, lo] = [hexLuminance(a), hexLuminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
    function historyButtonColors() {
      const page = /^#[0-9a-f]{6}$/i.test(data.theme?.page || '') ? data.theme.page : '#f3f5ef';
      const [h, s, l] = hexToHsl(page);
      const darken = l >= HISTORY_LIGHTNESS_THRESHOLD;
      const clamp = value => Math.min(1, Math.max(0, value));
      let lightness = clamp(l + (darken ? -HISTORY_LIGHTNESS_STEP : HISTORY_LIGHTNESS_STEP));
      let bg = hslToHex(h, s, lightness);
      let text = '#ffffff';
      // 文字が読みにくい中間色になったときは、読める(コントラスト比4.5以上)まで、背景から離れる方向へ明度を少しずつ補正する
      for (let i = 0; i < 60; i++) {
        const white = hexContrast(bg, '#ffffff'), dark = hexContrast(bg, '#14201c');
        text = white >= dark ? '#ffffff' : '#14201c';
        if (Math.max(white, dark) >= 4.5) break;
        lightness = clamp(lightness + (darken ? -0.01 : 0.01));
        bg = hslToHex(h, s, lightness);
      }
      const border = hslToHex(h, s, clamp(lightness + (darken ? -0.08 : 0.08)));
      return { bg, border, text };
    }
    function renderHistoryLauncher() {
      const { bg, border, text } = historyButtonColors();
      return `<button class="history-launch" type="button" data-action="open-history" style="background:${bg};border-color:${border};color:${text}"><span>履歴</span><span class="history-launch-note">全体連絡・練習予定の確認／編集／削除</span><span aria-hidden="true">›</span></button>`;
    }
    let historyState = { tab: 'notice', announcements: [], schedules: [], editing: null };
    const HISTORY_SCHEDULE_COLUMNS = 'id, title, content, starts_at, ends_at, location, starts_time_set';
    const historyDateLabel = key => new Intl.DateTimeFormat('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' }).format(new Date(`${key}T12:00:00`));
    function safeHistoryDate(value) {
      if (!value) return '日付不明';
      try { return dateLabel(japanDateKey(value)); }
      catch { return '日付不明'; }
    }
    const clipText = (value, max) => { const chars = Array.from(String(value ?? '').replace(/\s+/g, ' ').trim()); return chars.length > max ? `${chars.slice(0, max - 1).join('')}…` : chars.join(''); };
    function groupByDate(items, getKey) {
      const groups = new Map();
      for (const item of items) {
        const key = getKey(item);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(item);
      }
      return [...groups.entries()];
    }
    function historyRow(kind, item, sub) {
      const id = escapeHtml(item.id);
      const actions = kind === 'report' ? '' : `<div class="history-actions">${kind === 'notice' && !(item.recipient_ids && item.recipient_ids.length) ? lineShareButton(item.title, true) : ''}<button class="secondary-button" type="button" data-action="history-edit" data-kind="${kind}" data-id="${id}">編集</button><button class="danger-button" type="button" data-action="history-delete" data-kind="${kind}" data-id="${id}">削除</button></div>`;
      return `<div class="history-row"><div class="history-main"><div class="history-title">${escapeHtml(item.title)}</div><div class="history-sub">${escapeHtml(sub)}</div></div>${actions}</div>`;
    }
    function renderHistory() {
      if (!modalBackdrop.classList.contains('open')) return;
      const scrollTop = modal.scrollTop;
      const state = historyState;
      if (state.editing) {
        const { kind, id } = state.editing;
        const item = (kind === 'notice' ? state.announcements : state.schedules).find(row => row.id === id);
        if (!item) { state.editing = null; renderHistory(); return; }
        const buttons = '<div class="field full" style="display:flex;gap:8px"><button class="primary-button" type="submit">保存</button><button class="secondary-button" type="button" data-action="history-back">戻る</button></div>';
        const form = kind === 'notice'
          ? `<form id="historyEditForm" data-kind="notice" data-id="${escapeHtml(item.id)}" class="field-grid"><div class="field full"><label for="historyTitle">タイトル</label><input id="historyTitle" required maxlength="100" value="${escapeHtml(item.title)}"></div><div class="field full"><label for="historyBody">本文</label><textarea id="historyBody" rows="5">${escapeHtml(item.body)}</textarea></div><div class="field full"><div class="panel-note">編集しても、通知は再送されません。</div></div>${buttons}</form>`
          : `<form id="historyEditForm" data-kind="schedule" data-id="${escapeHtml(item.id)}" class="field-grid"><div class="field full"><label for="historyDate">日付</label><input id="historyDate" type="date" required value="${japanDateKey(item.starts_at)}"></div><div class="field full"><label>活動時間（任意）</label><div id="schedTimes-edit"></div></div><div class="field full"><label for="historyTitle">練習内容</label><input id="historyTitle" required value="${escapeHtml(item.title)}"></div><div class="field full"><label for="historyPlace">場所</label><input id="historyPlace" required value="${escapeHtml(item.location)}"></div><div class="field full"><label for="historyDetail">詳細</label><input id="historyDetail" value="${escapeHtml(item.content)}"></div><div class="field full"><label>タイムテーブル（任意）</label><div id="schedMenus-edit"></div></div>${buttons}</form>`;
        openModal(kind === 'notice' ? '全体連絡を編集' : '練習予定を編集', form);
        if (kind === 'schedule') renderScheduleEditor('edit');
        return;
      }
      const isNotice = state.tab === 'notice';
      const isSchedule = state.tab === 'schedule';
      const archivedReports = data.requests.filter(item => !isAttendanceReportKind(item.kind) && item.dbStatus !== 'pending');
      const tabs = `<div class="history-tabs"><button class="${isNotice ? 'primary-button' : 'secondary-button'}" type="button" data-action="history-tab" data-tab="notice">全体連絡</button><button class="${isSchedule ? 'primary-button' : 'secondary-button'}" type="button" data-action="history-tab" data-tab="schedule">練習予定</button><button class="${!isNotice && !isSchedule ? 'primary-button' : 'secondary-button'}" type="button" data-action="history-tab" data-tab="report">申請・報告</button></div>`;
      const groups = isNotice
        ? groupByDate(state.announcements, item => japanDateKey(item.created_at))
        : isSchedule
          ? groupByDate(state.schedules, item => japanDateKey(item.starts_at))
          : groupByDate(archivedReports, item => item.date);
      const list = groups.length
        ? groups.map(([key, items]) => `<div class="history-date">${escapeHtml(historyDateLabel(key))}</div>${items.map(item => isNotice
            ? historyRow('notice', item, (item.recipient_ids && item.recipient_ids.length ? '🔒 個人あて：' + (item.recipient_ids.map(id => data.members.find(m => m.id === id)?.name).filter(Boolean).join('、') || '指定の部員') + ' ／ ' : '') + clipText(item.body, 60))
            : isSchedule
              ? historyRow('schedule', item, [timeRangeLabel(item.starts_time_set === false ? '' : toJapanTime(item.starts_at), item.ends_at ? toJapanTime(item.ends_at) : ''), item.location].filter(Boolean).join(' · '))
              : historyRow('report', item, `申請日 ${safeHistoryDate(item.date)} · ${item.status} · 対応日 ${safeHistoryDate(item.updatedAt || item.createdAt)}`)).join('')}`).join('')
        : `<div class="empty-state">${isNotice ? '全体連絡' : isSchedule ? '練習予定' : '申請・報告'}の履歴はありません。</div>`;
      openModal('履歴', `${tabs}${list}`);
      modal.scrollTop = scrollTop;
    }
    async function openHistory() {
      historyState = { tab: 'notice', announcements: [], schedules: [], editing: null };
      openModal('履歴', '<div class="empty-state">読み込み中…</div>');
      const [announcements, schedules] = await Promise.all([
        supabaseClient.from('announcements').select('id, title, body, created_at, recipient_ids').eq('school_id', data.schoolId).order('created_at', { ascending: false }).limit(300),
        supabaseClient.from('schedules').select(HISTORY_SCHEDULE_COLUMNS).eq('school_id', data.schoolId).order('starts_at', { ascending: false }).limit(300)
      ]);
      historyState.announcements = checkedData(announcements);
      historyState.schedules = checkedData(schedules);
      renderHistory();
    }
    async function deleteHistoryItem(kind, id) {
      const isNotice = kind === 'notice';
      const item = (isNotice ? historyState.announcements : historyState.schedules).find(row => row.id === id);
      if (!item) return;
      if (!window.confirm(`「${item.title}」を削除しますか？この操作は取り消せません。`)) return;
      const deleted = checkedData(await supabaseClient.from(isNotice ? 'announcements' : 'schedules').delete().eq('id', id).eq('school_id', data.schoolId).select('id'));
      if (!deleted.length) throw new Error('削除できませんでした。すでに削除されているか、権限がありません。');
      if (isNotice) historyState.announcements = historyState.announcements.filter(row => row.id !== id);
      else historyState.schedules = historyState.schedules.filter(row => row.id !== id);
      renderHistory();
      await loadWorkspace(currentSession.user);
      showToast(isNotice ? '全体連絡を削除しました' : '練習予定を削除しました');
    }
    async function saveHistoryEdit(form) {
      const { kind, id } = form.dataset;
      const value = fieldId => document.getElementById(fieldId).value.trim();
      const title = value('historyTitle');
      if (!title) throw new Error('タイトルを入力してください。');
      if (kind === 'notice') {
        const updated = checkedData(await supabaseClient.from('announcements').update({ title, body: value('historyBody') }).eq('id', id).eq('school_id', data.schoolId).select('id, title, body, created_at, recipient_ids'));
        if (!updated.length) throw new Error('保存できませんでした。すでに削除されているか、権限がありません。');
        historyState.announcements = historyState.announcements.map(row => row.id === id ? updated[0] : row);
      } else {
        const place = value('historyPlace');
        if (!place) throw new Error('場所を入力してください。');
        const payload = buildSchedulePayload('edit', { id, title, place, detail: value('historyDetail'), date: value('historyDate') });
        const { error: saveError } = await supabaseClient.rpc('save_schedule', payload);
        if (saveError) throw saveError;
        historyState.schedules = checkedData(await supabaseClient.from('schedules').select(HISTORY_SCHEDULE_COLUMNS).eq('school_id', data.schoolId).order('starts_at', { ascending: false }).limit(300));
      }
      historyState.editing = null;
      renderHistory();
      await loadWorkspace(currentSession.user);
      showToast('保存しました');
    }
    const equipmentFree = item => item.total_count - data.equipmentLoans.filter(loan => loan.item_id === item.id).reduce((sum, loan) => sum + loan.quantity, 0);
    function renderEquipment() {
      const memberName = id => data.members.find(member => member.id === id)?.name || '不明な部員';
      const cards = data.equipmentItems.map(item => {
        const loans = data.equipmentLoans.filter(loan => loan.item_id === item.id);
        const out = loans.reduce((sum, loan) => sum + loan.quantity, 0);
        const free = item.total_count - out;
        const percent = item.total_count ? Math.round(out / item.total_count * 100) : 0;
        const loanRows = loans.map(loan => `<div class="equip-loan"><div class="person-info"><div class="person-name">${escapeHtml(memberName(loan.borrower_id))} · ${loan.quantity}個</div><div class="person-detail">${escapeHtml(formatPart(loan.borrower_part) || 'パート未入力')} · ${escapeHtml(dateLabel(japanDateKey(loan.borrowed_at)))}</div></div>${loan.borrower_id === data.userId || data.isAdmin ? `<button class="secondary-button" data-action="equip-return" data-loan-id="${escapeHtml(loan.id)}">返却</button>` : ''}</div>`).join('');
        return `<section class="panel equip-card"><div class="panel-head"><div><div class="panel-title">${escapeHtml(item.name)}</div><div class="panel-note">空き ${free} / 全${item.total_count}個</div></div></div><div class="panel-body"><div class="equip-bar"><span style="width:${percent}%"></span></div>${loanRows || '<div class="panel-note">貸出中はありません。</div>'}<div class="equip-actions"><button class="primary-button" data-action="equip-borrow" data-item-id="${escapeHtml(item.id)}" ${free < 1 ? 'disabled' : ''}>借りる</button>${data.isAdmin ? `<button class="secondary-button" data-action="equip-edit" data-item-id="${escapeHtml(item.id)}">編集</button>` : ''}</div></div></section>`;
      }).join('');
      content.innerHTML = `<div class="welcome-row"><div><div class="eyebrow">EQUIPMENT</div><h1>備品貸出</h1><div class="subheading">部の備品を、誰がいくつ借りているか一目でわかります。</div></div>${data.isAdmin ? '<button class="primary-button" data-action="equip-add">＋　備品を追加</button>' : ''}</div><div class="equip-grid">${cards || `<div class="empty-state">${data.isAdmin ? '備品がまだありません。「＋ 備品を追加」から、備品名と持っている個数を登録してください。' : '備品はまだ登録されていません。'}</div>`}</div>`;
    }
    const equipmentLedgerCategories = ['管楽器', '弦楽器', '打楽器', '軽音機材', '鍵盤楽器', '備品', 'その他'];
    const equipmentLedgerStatuses = ['使用中', '空き（保管中）', '貸出可', '修理・調整中'];
    const equipmentLedgerConditions = ['良好', '要調整', '修理中', '不良'];
    const equipmentLedgerUserInput = id => [...document.querySelectorAll('[data-ledger-user]')].find(input => input.dataset.ledgerUser === id);
    async function setEquipmentLedgerStatus(item, status, userName) {
      const cleanName = status === '空き（保管中）' ? '' : String(userName || '').trim().slice(0, 120);
      if (!equipmentLedgerStatuses.includes(status)) throw new Error('使用ステータスを確認してください。');
      const { error } = await supabaseClient.rpc('set_equipment_ledger_status', {
        p_item_id: item.id,
        p_usage_status: status,
        p_current_user_name: cleanName || null
      });
      if (error) throw error;
      await loadWorkspace(currentSession.user);
      showToast('使用状況を更新しました');
    }
    function renderEquipmentLedger() {
      const filters = equipmentLedgerFilters;
      const rows = data.equipmentLedger.filter(item => {
        const searchText = `${item.name} ${item.management_code || ''} ${item.current_user_name || ''}`.toLocaleLowerCase('ja');
        return (!filters.search || searchText.includes(filters.search.toLocaleLowerCase('ja')))
          && (!filters.category || item.category === filters.category)
          && (!filters.status || item.usage_status === filters.status);
      });
      const cards = rows.map(item => {
        const isInUse = item.usage_status === '使用中';
        const lastUpdated = item.updated_at ? new Intl.DateTimeFormat('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(item.updated_at)) : '';
        const availability = item.usage_status === '空き（保管中）' || item.usage_status === '貸出可';
        const statusClass = isInUse ? 'is-in-use' : availability ? 'is-available' : 'is-maintenance';
        return `<article class="panel ledger-card"><div class="panel-head"><div><div class="panel-title">${escapeHtml(item.name)}</div><div class="panel-note">${escapeHtml(item.category)}${item.management_code ? ` · ${escapeHtml(item.management_code)}` : ''}</div></div><span class="ledger-status ${statusClass}">${escapeHtml(item.usage_status)}</span></div><div class="panel-body"><div class="ledger-meta"><span>状態：${escapeHtml(item.condition)}</span>${item.shareable_to_gatti ? '<span class="ledger-share">Gatti連携候補</span>' : ''}</div>${item.notes ? `<p class="ledger-notes">${escapeHtml(item.notes)}</p>` : ''}<label class="ledger-user-field">現在の使用者<input type="text" maxlength="120" data-ledger-user="${escapeHtml(item.id)}" value="${escapeHtml(item.current_user_name || '')}" placeholder="${isInUse ? '氏名を入力（任意）' : '空きの場合は空欄'}" aria-label="${escapeHtml(item.name)}の現在の使用者"></label><div class="ledger-actions"><button type="button" class="${isInUse ? 'secondary-button' : 'primary-button'}" data-action="ledger-toggle" data-item-id="${escapeHtml(item.id)}">${isInUse ? '空きにする' : '使用中にする'}</button><select data-ledger-status="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.name)}の使用ステータス">${equipmentLedgerStatuses.map(status => `<option value="${escapeHtml(status)}" ${item.usage_status === status ? 'selected' : ''}>${escapeHtml(status)}</option>`).join('')}</select>${data.isAdmin ? `<button type="button" class="secondary-button" data-action="ledger-edit" data-item-id="${escapeHtml(item.id)}">編集</button>` : ''}</div><div class="ledger-updated">${lastUpdated ? `最終更新 ${escapeHtml(lastUpdated)}` : ''}</div></div></article>`;
      }).join('');
      content.innerHTML = `<div class="welcome-row"><div><div class="eyebrow">EQUIPMENT LEDGER</div><h1>楽器・備品台帳</h1><div class="subheading">部の楽器・備品の状態と使用状況</div></div>${data.isAdmin ? '<button type="button" class="primary-button" data-action="ledger-add">＋　台帳に追加</button>' : ''}</div><form id="ledgerFilterForm" class="ledger-filters"><input name="search" type="search" value="${escapeHtml(filters.search)}" placeholder="名前・管理番号・使用者で検索" aria-label="台帳を検索"><select name="category" aria-label="カテゴリで絞り込み"><option value="">すべてのカテゴリ</option>${equipmentLedgerCategories.map(category => `<option value="${escapeHtml(category)}" ${filters.category === category ? 'selected' : ''}>${escapeHtml(category)}</option>`).join('')}</select><select name="status" aria-label="ステータスで絞り込み"><option value="">すべての状態</option>${equipmentLedgerStatuses.map(status => `<option value="${escapeHtml(status)}" ${filters.status === status ? 'selected' : ''}>${escapeHtml(status)}</option>`).join('')}</select><button type="submit" class="secondary-button">絞り込む</button></form><div class="equip-grid">${cards || `<div class="empty-state">${data.equipmentLedger.length ? '条件に合う台帳がありません。' : data.isAdmin ? '台帳に登録された楽器・備品はありません。' : '台帳はまだ登録されていません。'}</div>`}</div>`;
    }
    function openEquipmentLedgerModal(item = null) {
      if (!data.isAdmin) return;
      const categoryOptions = equipmentLedgerCategories.map(category => `<option value="${escapeHtml(category)}" ${item?.category === category ? 'selected' : ''}>${escapeHtml(category)}</option>`).join('');
      const statusOptions = equipmentLedgerStatuses.map(status => `<option value="${escapeHtml(status)}" ${(item?.usage_status || '空き（保管中）') === status ? 'selected' : ''}>${escapeHtml(status)}</option>`).join('');
      const conditionOptions = equipmentLedgerConditions.map(condition => `<option value="${escapeHtml(condition)}" ${(item?.condition || '良好') === condition ? 'selected' : ''}>${escapeHtml(condition)}</option>`).join('');
      openModal(item ? '台帳を編集' : '楽器・備品を追加', `<form id="equipmentLedgerForm" data-id="${item ? escapeHtml(item.id) : ''}" class="field-grid"><div class="field full"><label for="ledgerName">楽器・備品名</label><input id="ledgerName" required maxlength="120" value="${escapeHtml(item?.name || '')}" placeholder="例：トランペット 1号機"></div><div class="field"><label for="ledgerCategory">カテゴリ</label><select id="ledgerCategory">${categoryOptions}</select></div><div class="field"><label for="ledgerCode">管理番号（任意）</label><input id="ledgerCode" maxlength="80" value="${escapeHtml(item?.management_code || '')}"></div><div class="field"><label for="ledgerCondition">状態</label><select id="ledgerCondition">${conditionOptions}</select></div><div class="field"><label for="ledgerUsageStatus">使用ステータス</label><select id="ledgerUsageStatus">${statusOptions}</select></div><div class="field full"><label for="ledgerCurrentUser">現在の使用者（任意）</label><input id="ledgerCurrentUser" maxlength="120" value="${escapeHtml(item?.current_user_name || '')}" placeholder="空きの場合は空欄"></div><div class="field full"><label for="ledgerNotes">メモ・備考</label><textarea id="ledgerNotes" maxlength="2000" placeholder="メーカー、型番、購入時期、注意事項など">${escapeHtml(item?.notes || '')}</textarea></div><label class="ledger-share-toggle"><input id="ledgerShareable" type="checkbox" ${item?.shareable_to_gatti ? 'checked' : ''}><span>外部シェア（Gatti）対象としてマークする</span></label><div class="field full"><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">保存</button></div></div>${item ? `<div class="field full"><button type="button" class="danger-button" data-action="ledger-delete" data-item-id="${escapeHtml(item.id)}">この台帳項目を削除</button></div>` : ''}</form>`);
    }
    function tempoMark(bpm) {
      if (bpm < 40) return 'Largo';
      if (bpm < 60) return 'Adagio';
      if (bpm < 76) return 'Andante';
      if (bpm < 108) return 'Moderato';
      if (bpm < 120) return 'Allegretto';
      if (bpm < 156) return 'Allegro';
      if (bpm < 176) return 'Vivace';
      return 'Presto';
    }
    function syncMetroReadouts() {
      document.querySelectorAll('[data-metro-bpm]').forEach(node => { node.textContent = String(tunerState.bpm); });
      document.querySelectorAll('[data-metro-mark]').forEach(node => { node.textContent = tempoMark(tunerState.bpm); });
      const range = document.getElementById('metroRange');
      if (range) range.value = String(tunerState.bpm);
      document.querySelectorAll('[data-action="metro-start-stop"], [data-action="metro-mini-toggle"]').forEach(button => {
        const label = tunerState.scheduler ? 'メトロノームを停止' : 'メトロノームを再生';
        button.textContent = tunerState.scheduler ? '■' : '▶';
        button.setAttribute('aria-label', label);
      });
      if (tunerState.scheduler) updateMetroMediaMetadata();
    }
    function updateMetroMediaMetadata() {
      if (!('mediaSession' in navigator) || !window.MediaMetadata) return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: 'Tutti メトロノーム',
          artist: `${tunerState.bpm} BPM`,
          album: data.clubName || 'Tutti'
        });
      } catch (error) {
        console.warn('Metronome media metadata could not be updated', error);
      }
    }
    function setMetroBpm(value) {
      tunerState.bpm = Math.max(30, Math.min(250, Math.round(Number(value) || 120)));
      if (tunerState.scheduler) tunerState.nextTickTime = Math.min(tunerState.nextTickTime, (tunerState.audioContext?.currentTime || 0) + 0.025);
      syncMetroReadouts();
    }
    function metroAudioContext() {
      if (!tunerState.audioContext) tunerState.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      return tunerState.audioContext;
    }
    const metroAccentPatterns = {
      5: [
        { label: '5/4', middle: [] },
        { label: '3+2/4', middle: [3] },
        { label: '2+3/4', middle: [2] }
      ],
      6: [
        { label: '6/4', middle: [] },
        { label: '3+3/4', middle: [3] },
        { label: '2+2+2/4', middle: [2, 4] }
      ]
    };
    function currentMetroAccentPattern() {
      const patterns = metroAccentPatterns[tunerState.beats];
      return patterns?.[tunerState.accentPattern] || { label: `${tunerState.beats}/4`, middle: [] };
    }
    function metroAccentForBeat(beat) {
      if (beat === 0) return 'strong';
      return currentMetroAccentPattern().middle.includes(beat) ? 'middle' : 'normal';
    }
    function scheduleMetroClick(context, time, accent) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const frequency = accent === 'strong' ? 1560 : accent === 'middle' ? 1320 : accent === 'subdivision' ? 740 : 1040;
      const volume = accent === 'strong' ? 0.19 : accent === 'middle' ? 0.16 : accent === 'subdivision' ? 0.075 : 0.12;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.008, tunerState.volume * volume), time + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.055);
      oscillator.connect(gain); gain.connect(context.destination);
      tunerState.scheduledOscillators.add(oscillator);
      oscillator.addEventListener('ended', () => tunerState.scheduledOscillators.delete(oscillator), { once: true });
      oscillator.start(time); oscillator.stop(time + 0.06);
    }
    function startMetroBackgroundAudio() {
      if (!tunerState.backgroundAudio) {
        const audio = document.createElement('audio');
        audio.loop = true;
        audio.setAttribute('playsinline', '');
        audio.src = SILENT_WAV;
        audio.volume = 0.02;
        audio.hidden = true;
        document.body.appendChild(audio);
        tunerState.backgroundAudio = audio;
      }
      return tunerState.backgroundAudio.play().catch(error => {
        console.warn('Metronome keep-alive audio could not start', error);
      });
    }
    function registerMetroMediaSession() {
      if (!('mediaSession' in navigator)) return;
      updateMetroMediaMetadata();
      const setHandler = (action, handler) => {
        try { navigator.mediaSession.setActionHandler(action, handler); }
        catch (error) { console.warn(`Media Session ${action} action is unavailable`, error); }
      };
      setHandler('play', startMetronome);
      setHandler('pause', stopMetronome);
      setHandler('stop', stopMetronome);
      try { navigator.mediaSession.playbackState = 'playing'; }
      catch (error) { console.warn('Metronome media playback state could not be updated', error); }
    }
    function restorePlayerMediaSession() {
      if (!('mediaSession' in navigator)) return;
      const audio = playerState.audio;
      try {
        if (audio && playerState.songId) {
          navigator.mediaSession.setActionHandler('play', () => audio.play().catch(() => {}));
          navigator.mediaSession.setActionHandler('pause', () => audio.pause());
          navigator.mediaSession.setActionHandler('stop', closePlayer);
          navigator.mediaSession.setActionHandler('seekto', detail => { if (Number.isFinite(detail.seekTime)) audio.currentTime = detail.seekTime; });
          navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
        } else {
          ['play', 'pause', 'stop', 'seekto'].forEach(action => { try { navigator.mediaSession.setActionHandler(action, null); } catch {} });
          navigator.mediaSession.metadata = null;
          navigator.mediaSession.playbackState = 'none';
        }
      } catch {}
    }
    async function startMetronome() {
      if (tunerState.scheduler || tunerState.startInProgress) return;
      tunerState.startInProgress = true;
      const request = ++tunerState.startSequence;
      try {
        const context = metroAudioContext();
        const keepAliveStarted = startMetroBackgroundAudio();
        registerMetroMediaSession();
        if (context.state === 'suspended') await context.resume();
        await keepAliveStarted;
        if (request !== tunerState.startSequence) return;
        const now = context.currentTime;
        tunerState.tickCount = 1;
        tunerState.currentBeat = { time: now, index: 0 };
        tunerState.beatEvents = [];
        tunerState.nextTickTime = now + 60 / tunerState.bpm / tunerState.subdivision;
        scheduleMetroClick(context, now, 'strong');
        tunerState.scheduler = window.setInterval(() => {
          if (context.state === 'suspended') context.resume().catch(() => {});
          const horizon = context.currentTime + (document.visibilityState === 'hidden' ? 2 : 0.12);
          let scheduled = 0;
          while (tunerState.nextTickTime < horizon && scheduled++ < 24) {
            const step = tunerState.tickCount;
            const beat = Math.floor(step / tunerState.subdivision) % tunerState.beats;
            const subdivision = step % tunerState.subdivision;
            const accent = subdivision > 0 ? 'subdivision' : metroAccentForBeat(beat);
            scheduleMetroClick(context, tunerState.nextTickTime, accent);
            if (subdivision === 0) tunerState.beatEvents.push({ time: tunerState.nextTickTime, index: beat });
            tunerState.nextTickTime += 60 / tunerState.bpm / tunerState.subdivision;
            tunerState.tickCount++;
          }
        }, 25);
        syncMetroReadouts();
        ensureToolAnimation();
      } catch (error) {
        stopMetronome();
        console.error('Metronome could not start', error);
        showToast('メトロノームを開始できませんでした');
      } finally {
        if (request === tunerState.startSequence) tunerState.startInProgress = false;
      }
    }
    function stopMetronome() {
      tunerState.startSequence++;
      tunerState.startInProgress = false;
      if (tunerState.scheduler) window.clearInterval(tunerState.scheduler);
      tunerState.scheduler = null;
      tunerState.scheduledOscillators.forEach(oscillator => {
        try { oscillator.stop(); } catch {}
      });
      tunerState.scheduledOscillators.clear();
      tunerState.beatEvents = [];
      if (tunerState.backgroundAudio) {
        tunerState.backgroundAudio.pause();
        tunerState.backgroundAudio.currentTime = 0;
      }
      syncMetroReadouts();
      restorePlayerMediaSession();
    }
    function setSubdivision(value) {
      tunerState.subdivision = Math.max(1, Math.min(4, Number(value) || 1));
      if (tunerState.scheduler && tunerState.audioContext) {
        tunerState.tickCount = Math.ceil(tunerState.tickCount / tunerState.subdivision) * tunerState.subdivision;
        tunerState.nextTickTime = tunerState.audioContext.currentTime + 0.03;
      }
      document.querySelectorAll('[data-subdivision]').forEach(button => button.classList.toggle('selected', Number(button.dataset.subdivision) === tunerState.subdivision));
    }
    function drawMetronomeBeats() {
      const container = document.getElementById('metroBeats');
      if (!container) return;
      if (container.childElementCount !== tunerState.beats) {
        container.innerHTML = Array.from({ length: tunerState.beats }, (_, index) => `<span class="metro-beat" data-beat-index="${index}" aria-label="${index + 1}拍目"></span>`).join('');
      }
      const middleBeats = currentMetroAccentPattern().middle;
      const badge = document.getElementById('metroPatternBadge');
      if (badge) badge.textContent = currentMetroAccentPattern().label;
      container.querySelectorAll('.metro-beat').forEach((dot, index) => {
        const isMiddleAccent = middleBeats.includes(index);
        dot.classList.toggle('middle-accent', isMiddleAccent);
        dot.classList.toggle('current', tunerState.scheduler && index === tunerState.currentBeat.index);
        dot.setAttribute('aria-label', `${index + 1}拍目${isMiddleAccent ? '・中アクセント' : index === 0 ? '・強アクセント' : ''}`);
      });
    }
    function updateMetroBeatGauge(now) {
      const container = document.getElementById('metroBeats');
      if (!container) return;
      const elapsed = Math.max(0, now - tunerState.currentBeat.time);
      const fill = tunerState.scheduler ? Math.max(0, Math.min(1, elapsed / (60 / tunerState.bpm))) : 0;
      container.querySelectorAll('.metro-beat').forEach((dot, index) => {
        dot.style.setProperty('--beat-fill', `${index === tunerState.currentBeat.index ? fill * 100 : 0}%`);
        dot.classList.toggle('current', tunerState.scheduler && index === tunerState.currentBeat.index);
      });
    }
    function tunerNoteName(midi) {
      const sharp = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
      const japanese = ['ド', 'ド♯', 'レ', 'ミ♭', 'ミ', 'ファ', 'ファ♯', 'ソ', 'ラ♭', 'ラ', 'シ♭', 'シ'];
      const names = tunerState.noteStyle === 'japanese' ? japanese : sharp;
      const note = ((midi % 12) + 12) % 12;
      return `${names[note]}${Math.floor(midi / 12) - 1}`;
    }
    function renderTunerMeterTicks() {
      return Array.from({ length: 11 }, (_, index) => {
        const cents = -50 + index * 10;
        const angle = Math.PI - (index / 10) * Math.PI;
        const x1 = 160 + Math.cos(angle) * 112, y1 = 158 - Math.sin(angle) * 112;
        const x2 = 160 + Math.cos(angle) * (index % 5 === 0 ? 128 : 122), y2 = 158 - Math.sin(angle) * (index % 5 === 0 ? 128 : 122);
        const tx = 160 + Math.cos(angle) * 95, ty = 158 - Math.sin(angle) * 95 + 4;
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="tuner-tick ${index % 5 === 0 ? 'major' : ''}"/>${index % 5 === 0 ? `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" class="tuner-tick-label">${cents > 0 ? '+' : ''}${cents}</text>` : ''}`;
      }).join('');
    }
    function renderTunerTool() {
      const modeTabs = `<div class="tool-mode-tabs" role="tablist" aria-label="音楽ツール"><button type="button" class="tool-mode-tab ${tunerState.view === 'metronome' ? 'active' : ''}" data-tool-view="metronome" role="tab" aria-selected="${tunerState.view === 'metronome'}">メトロノーム</button><button type="button" class="tool-mode-tab ${tunerState.view === 'tuner' ? 'active' : ''}" data-tool-view="tuner" role="tab" aria-selected="${tunerState.view === 'tuner'}">チューナー</button></div>`;
      if (tunerState.view === 'metronome') {
        content.innerHTML = `<div class="tool-page"><div class="tool-heading"><div><div class="eyebrow">PRACTICE TOOLS</div><h1>チューナー・メトロノーム</h1></div>${modeTabs}</div>
          <section class="tuner-tool-panel metronome-panel"><div class="metro-tempo"><div class="metro-tempo-controls"><button type="button" class="metro-adjust" data-metro-step="-1" aria-label="BPMを下げる">−</button><div class="metro-readout"><div><span class="metro-bpm" data-metro-bpm>${tunerState.bpm}</span><span class="metro-unit">BPM</span></div><div class="metro-mark" data-metro-mark>${tempoMark(tunerState.bpm)}</div></div><button type="button" class="metro-adjust" data-metro-step="1" aria-label="BPMを上げる">＋</button></div><input id="metroRange" class="metro-range" type="range" min="30" max="250" value="${tunerState.bpm}" aria-label="テンポ BPM"></div>
          <div class="metro-config"><div class="metro-beat-tap"><button type="button" class="secondary-button metro-tap" data-action="metro-tap">⌁ <span>タップテンポ</span></button><div class="beat-select" aria-label="拍子">${[1,2,3,4,5,6].map(count => `<button type="button" class="beat-select-button ${tunerState.beats === count ? 'selected' : ''}" data-beats="${count}" aria-label="${count}拍子">${count}</button>`).join('')}</div></div><div class="metro-subdivision"><span class="metro-caption">音符の細かさ</span><div class="subdivision-select">${[[1,'♩','4分音符'],[2,'♫','8分音符'],[3,'♬','3連符'],[4,'▦','16分音符']].map(([count,icon,label]) => `<button type="button" class="subdivision-button ${tunerState.subdivision === count ? 'selected' : ''}" data-subdivision="${count}" aria-label="${label}"><span>${icon}</span><small>${label}</small></button>`).join('')}</div></div></div>
          <div class="metro-play-area"><button type="button" class="metro-play" data-action="metro-start-stop" aria-label="${tunerState.scheduler ? 'メトロノームを停止' : 'メトロノームを再生'}"><span class="metro-play-symbol">${tunerState.scheduler ? '■' : '▶'}</span><span>${tunerState.scheduler ? '停止' : 'スタート'}</span></button><div class="metro-play-options"><label class="metro-option"><input type="checkbox" data-action="metro-flash" ${tunerState.flash ? 'checked' : ''}><span>画面フラッシュ</span></label><label class="metro-option"><input type="checkbox" data-action="metro-vibrate" ${tunerState.vibrate ? 'checked' : ''}><span>バイブレーション</span></label></div></div>
          <div class="metro-gauge-wrap"><div class="metro-gauge-heading"><span class="metro-gauge-label">拍の流れ</span><span class="metro-pattern-badge" id="metroPatternBadge">${currentMetroAccentPattern().label}</span></div><div class="metro-beats" id="metroBeats"></div></div></section></div>`;
        drawMetronomeBeats();
        syncMetroReadouts();
        if (tunerState.scheduler) ensureToolAnimation();
        return;
      }
      const noteDisplay = tunerState.pitch ? tunerNoteName(tunerState.pitch.displayMidi) : '—';
      const frequencyDisplay = tunerState.pitch ? `${tunerNoteName(tunerState.pitch.displayMidi)} : ${Math.round(tunerState.pitch.frequency)}Hz` : '音を検出していません';
      content.innerHTML = `<div class="tool-page"><div class="tool-heading"><div><div class="eyebrow">PRACTICE TOOLS</div><h1>チューナー・メトロノーム</h1></div>${modeTabs}</div>
        <section class="tuner-tool-panel tuner-panel"><div class="tuner-mini-bar"><button type="button" class="tuner-mini-tempo" data-action="metro-mini-bpm" aria-label="タップしてBPMを1上げる">♩ = <strong data-metro-bpm>${tunerState.bpm}</strong></button><button type="button" class="icon-button tuner-mini-play" data-action="metro-mini-toggle" aria-label="メトロノームを再生">${tunerState.scheduler ? '■' : '▶'}</button><button type="button" class="tuner-mini-mode" data-tool-view="metronome">メトロノーム画面へ →</button><button type="button" class="tuning-fork-button ${tunerState.referenceOscillator ? 'active' : ''}" data-action="tuner-reference" aria-label="基準音を再生・停止">♮ <span>${tunerState.referenceOscillator ? '音叉停止' : '音叉'}</span></button></div>
        <div class="tuner-settings-row"><select class="tuner-reference-note" data-tuner-reference-note aria-label="音叉の基準音"><option value="A4" ${tunerState.referenceNote === 'A4' ? 'selected' : ''}>音叉 A4</option><option value="B♭4" ${tunerState.referenceNote === 'B♭4' ? 'selected' : ''}>音叉 B♭4</option><option value="F4" ${tunerState.referenceNote === 'F4' ? 'selected' : ''}>音叉 F4</option><option value="C5" ${tunerState.referenceNote === 'C5' ? 'selected' : ''}>音叉 C5</option></select><div class="tuner-a4-control"><span class="tuner-setting-label">基準ピッチ</span><button type="button" data-action="tuner-a4-step" data-step="-1" aria-label="基準ピッチを下げる">−</button><strong>A4 = <span id="tunerA4Value">${tunerState.a4}</span>Hz</strong><button type="button" data-action="tuner-a4-step" data-step="1" aria-label="基準ピッチを上げる">＋</button></div><select class="tuner-transposition" data-tuner-transposition aria-label="移調楽器"><option value="C" ${tunerState.transposition === 'C' ? 'selected' : ''}>実音 (C)</option><option value="Bb" ${tunerState.transposition === 'Bb' ? 'selected' : ''}>B♭管</option><option value="Eb" ${tunerState.transposition === 'Eb' ? 'selected' : ''}>E♭管</option><option value="F" ${tunerState.transposition === 'F' ? 'selected' : ''}>F管</option></select><button type="button" class="tuner-style-button" data-action="tuner-note-style">${tunerState.noteStyle === 'japanese' ? 'ドレミ表示' : 'CDE表示'}</button></div>
        <div class="tuner-meter-wrap"><div class="tuner-meter-readout ${tunerState.pitch && Math.abs(tunerState.pitch.cents) <= 5 ? 'in-tune' : ''}" id="tunerMeterReadout">${frequencyDisplay}</div><svg class="tuner-meter" viewBox="0 0 320 190" role="img" aria-label="セントのずれを示す半円メーター"><path class="tuner-arc" d="M32 158 A128 128 0 0 1 288 158"/>${renderTunerMeterTicks()}<g id="tunerNeedle" class="tuner-needle ${tunerState.pitch && Math.abs(tunerState.pitch.cents) <= 5 ? 'in-tune' : ''}" transform="rotate(${(tunerState.pitch?.cents || 0) * 1.8} 160 158)"><line x1="160" y1="158" x2="160" y2="48"/><circle cx="160" cy="158" r="7"/></g><text class="tuner-cent-readout ${tunerState.pitch && Math.abs(tunerState.pitch.cents) <= 5 ? 'in-tune' : ''}" id="tunerCentReadout" x="160" y="144" text-anchor="middle">${tunerState.pitch ? `${tunerState.pitch.cents > 0 ? '+' : ''}${Math.round(tunerState.pitch.cents)}¢` : '—¢'}</text></svg><div class="tuner-note-display ${tunerState.pitch && Math.abs(tunerState.pitch.cents) <= 5 ? 'in-tune' : ''}" id="tunerNoteDisplay">${noteDisplay}</div><div class="tuner-mic-status" id="tunerMicStatus" aria-live="polite">${tunerState.micActive ? 'マイク入力中' : escapeHtml(tunerState.micError || 'マイクを開始して音を合わせます')}</div><button type="button" class="primary-button tuner-mic-button" data-action="tuner-mic-toggle">${tunerState.micActive ? 'マイクを停止' : 'マイクを開始'}</button></div>
        <div class="tuner-chart-wrap"><div class="tuner-chart-head"><span>ピッチの推移</span><span>−40¢　0　＋40¢</span></div><canvas id="tunerPitchChart" aria-label="直近のピッチ推移"></canvas></div></section></div>`;
      syncMetroReadouts();
      ensureToolAnimation();
    }
    function ensureToolAnimation() {
      if (tunerState.animationFrame) return;
      const animate = now => {
        tunerState.animationFrame = 0;
        if (tunerState.scheduler && tunerState.audioContext) {
          const audioNow = tunerState.audioContext.currentTime;
          let event;
          while (tunerState.beatEvents.length && tunerState.beatEvents[0].time <= audioNow) event = tunerState.beatEvents.shift();
          if (event) {
            tunerState.currentBeat = event;
            if (tunerState.flash && document.visibilityState === 'visible') {
              document.body.classList.add('metro-flash');
              clearTimeout(tunerState.flashTimer);
              tunerState.flashTimer = setTimeout(() => document.body.classList.remove('metro-flash'), 65);
            }
            if (tunerState.vibrate && document.visibilityState === 'visible' && navigator.vibrate) navigator.vibrate(event.index === 0 ? 24 : 14);
          }
          updateMetroBeatGauge(audioNow);
        }
        if (tunerState.micActive && tunerState.analyser && activePage === 'tuner') {
          if (now - tunerState.lastPitchAt >= 70) {
            tunerState.lastPitchAt = now;
            analyzeTunerPitch(now);
          }
          drawTunerPitchChart(now);
        }
        if (tunerState.scheduler || tunerState.micActive) tunerState.animationFrame = requestAnimationFrame(animate);
      };
      tunerState.animationFrame = requestAnimationFrame(animate);
    }
    function analyzeTunerPitch(now) {
      const analyser = tunerState.analyser, buffer = tunerState.micBuffer;
      if (!analyser || !buffer) return;
      analyser.getFloatTimeDomainData(buffer);
      let mean = 0, rms = 0;
      for (let index = 0; index < buffer.length; index++) { mean += buffer[index]; rms += buffer[index] * buffer[index]; }
      mean /= buffer.length;
      if (Math.sqrt(rms / buffer.length) < 0.012) { tunerState.pitch = null; updateTunerReadouts(); return; }
      const sampleRate = tunerState.micContext.sampleRate;
      const minLag = Math.max(2, Math.floor(sampleRate / 1000));
      const maxLag = Math.min(buffer.length - 2, Math.ceil(sampleRate / 55));
      const correlations = new Float32Array(maxLag + 1);
      let bestLag = 0, bestCorrelation = 0;
      for (let lag = minLag; lag <= maxLag; lag++) {
        let cross = 0, leftEnergy = 0, rightEnergy = 0;
        for (let index = 0; index < buffer.length - lag; index++) {
          const left = buffer[index] - mean, right = buffer[index + lag] - mean;
          cross += left * right; leftEnergy += left * left; rightEnergy += right * right;
        }
        const correlation = cross / Math.sqrt(leftEnergy * rightEnergy || 1);
        correlations[lag] = correlation;
        if (correlation > bestCorrelation) { bestCorrelation = correlation; bestLag = lag; }
      }
      if (!bestLag || bestCorrelation < 0.72) { tunerState.pitch = null; updateTunerReadouts(); return; }
      const left = correlations[bestLag - 1], center = correlations[bestLag], right = correlations[bestLag + 1];
      const adjustment = 0.5 * (left - right) / (left - 2 * center + right || 1);
      const frequency = sampleRate / (bestLag + adjustment);
      const rawMidi = 69 + 12 * Math.log2(frequency / tunerState.a4);
      const concertMidi = Math.round(rawMidi);
      const offsets = { C: 0, Bb: -2, Eb: -9, F: -7 };
      tunerState.pitch = { frequency, cents: (rawMidi - concertMidi) * 100, concertMidi, displayMidi: concertMidi - offsets[tunerState.transposition] };
      tunerState.pitchHistory.push({ time: now, cents: tunerState.pitch.cents });
      tunerState.pitchHistory = tunerState.pitchHistory.filter(point => now - point.time <= 6000).slice(-180);
      updateTunerReadouts();
    }
    function updateTunerReadouts() {
      const pitch = tunerState.pitch;
      if (pitch) {
        const offsets = { C: 0, Bb: -2, Eb: -9, F: -7 };
        pitch.displayMidi = pitch.concertMidi - offsets[tunerState.transposition];
      }
      const note = pitch ? tunerNoteName(pitch.displayMidi) : '—';
      const inTune = Boolean(pitch && Math.abs(pitch.cents) <= 5);
      const meter = document.getElementById('tunerMeterReadout');
      if (!meter) return;
      meter.textContent = pitch ? `${note} : ${Math.round(pitch.frequency)}Hz` : '音を検出していません';
      meter.classList.toggle('in-tune', inTune);
      const noteDisplay = document.getElementById('tunerNoteDisplay');
      noteDisplay.textContent = note; noteDisplay.classList.toggle('in-tune', inTune);
      const needle = document.getElementById('tunerNeedle');
      needle.setAttribute('transform', `rotate(${pitch ? pitch.cents * 1.8 : 0} 160 158)`);
      needle.classList.toggle('in-tune', inTune);
      const cents = document.getElementById('tunerCentReadout');
      cents.textContent = pitch ? `${pitch.cents > 0 ? '+' : ''}${Math.round(pitch.cents)}¢` : '—¢';
      cents.classList.toggle('in-tune', inTune);
      const a4 = document.getElementById('tunerA4Value');
      if (a4) a4.textContent = String(tunerState.a4);
    }
    function drawTunerPitchChart(now) {
      const canvas = document.getElementById('tunerPitchChart');
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ratio = window.devicePixelRatio || 1;
      const width = Math.round(rect.width * ratio), height = Math.round(rect.height * ratio);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const context = canvas.getContext('2d');
      context.clearRect(0, 0, width, height);
      context.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--line').trim() || '#e6eae3';
      context.lineWidth = ratio;
      for (let row = 0; row <= 4; row++) {
        const y = Math.round(row * height / 4) + .5;
        context.beginPath(); context.moveTo(0, y); context.lineTo(width, y); context.stroke();
      }
      context.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--green').trim() || '#2f7161';
      context.lineWidth = 2 * ratio; context.lineJoin = 'round'; context.lineCap = 'round';
      const points = tunerState.pitchHistory.filter(point => now - point.time <= 5000);
      if (points.length < 2) return;
      context.beginPath();
      points.forEach((point, index) => {
        const x = width - (now - point.time) / 5000 * width;
        const y = height / 2 - Math.max(-40, Math.min(40, point.cents)) / 40 * (height / 2);
        if (!index) context.moveTo(x, y); else context.lineTo(x, y);
      });
      context.stroke();
    }
    async function startTunerMic() {
      if (tunerState.micActive) return;
      if (!navigator.mediaDevices?.getUserMedia) { tunerState.micError = 'このブラウザーではマイクを利用できません'; renderTunerTool(); return; }
      tunerState.micError = '';
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
        if (activePage !== 'tuner') { stream.getTracks().forEach(track => track.stop()); return; }
        const context = new (window.AudioContext || window.webkitAudioContext)();
        if (context.state === 'suspended') await context.resume();
        const analyser = context.createAnalyser();
        analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0;
        context.createMediaStreamSource(stream).connect(analyser);
        tunerState.micStream = stream; tunerState.micContext = context; tunerState.analyser = analyser;
        tunerState.micBuffer = new Float32Array(analyser.fftSize); tunerState.micActive = true; tunerState.pitchHistory = [];
        renderTunerTool();
      } catch (error) {
        tunerState.micError = error?.name === 'NotAllowedError' ? 'マイクの使用が許可されていません' : 'マイクを開始できませんでした';
        renderTunerTool();
      }
    }
    function stopTunerMic() {
      tunerState.micActive = false;
      tunerState.micStream?.getTracks().forEach(track => track.stop());
      tunerState.micStream = null; tunerState.analyser = null; tunerState.micBuffer = null;
      if (tunerState.micContext) tunerState.micContext.close().catch(() => {});
      tunerState.micContext = null; tunerState.pitch = null; tunerState.pitchHistory = [];
    }
    function playReferenceTone() {
      const context = metroAudioContext();
      if (context.state === 'suspended') context.resume().catch(() => {});
      if (tunerState.referenceOscillator) {
        try { tunerState.referenceOscillator.stop(); } catch {}
        tunerState.referenceOscillator = null;
        return;
      }
      const notes = { A4: 69, 'B♭4': 70, F4: 65, C5: 72 };
      const frequency = tunerState.a4 * 2 ** ((notes[tunerState.referenceNote] - 69) / 12);
      const oscillator = context.createOscillator(), gain = context.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency;
      gain.gain.value = 0.12;
      oscillator.connect(gain); gain.connect(context.destination); oscillator.start();
      tunerState.referenceOscillator = oscillator;
      oscillator.onended = () => { if (tunerState.referenceOscillator === oscillator) tunerState.referenceOscillator = null; };
    }
    function renderActivityHub() {
      content.innerHTML = `<div class="welcome-row"><div><div class="eyebrow">ACTIVITIES</div><h1>活動・備品</h1><div class="subheading">練習に必要な資料や、部の備品を確認できます。</div></div></div>
        <div class="stack">
          <button type="button" class="settings-action" data-page="library"><span class="contact-option-icon">♫</span><span class="settings-action-main"><span class="settings-action-title">楽譜・音源</span><br><span class="settings-action-note">共有された楽譜や参考音源を見る</span></span><span aria-hidden="true">→</span></button>
          <button type="button" class="settings-action" data-page="equipment"><span class="contact-option-icon">♩</span><span class="settings-action-main"><span class="settings-action-title">備品貸出</span><br><span class="settings-action-note">備品の空き状況を確認・貸出する</span></span><span aria-hidden="true">→</span></button>
          <button type="button" class="settings-action" data-page="equipmentLedger"><span class="contact-option-icon">♫</span><span class="settings-action-main"><span class="settings-action-title">楽器・備品台帳</span><br><span class="settings-action-note">個体ごとの状態と使用状況を確認・更新する</span></span><span aria-hidden="true">→</span></button>
          <button type="button" class="settings-action" data-page="tuner"><span class="contact-option-icon">⏱</span><span class="settings-action-main"><span class="settings-action-title">チューナー・メトロノーム</span><br><span class="settings-action-note">メトロノームと442Hz基準チューナーを使う</span></span><span aria-hidden="true">→</span></button>
        </div>`;
    }
    function renderSettings() {
      const currentMember = data.members.find(member => member.id === data.userId);
      const pendingCount = data.requests.filter(item => !isAttendanceReportKind(item.kind) && item.status === '確認待ち').length;
      content.innerHTML = `<div class="welcome-row"><div><div class="eyebrow">ACCOUNT</div><h1>管理</h1><div class="subheading">${escapeHtml(data.schoolName)} · ${escapeHtml(data.clubName)}</div></div></div>
        <div class="stack">
          <section class="panel"><div class="panel-head"><div><div class="panel-title">マイページ</div><div class="panel-note">プロフィール情報</div></div><button type="button" class="secondary-button" data-action="edit-own-profile">編集</button></div><div class="panel-body"><div class="person-row"><div class="user-avatar">${escapeHtml(initials(data.userName || '♪'))}</div><div class="person-info"><div class="person-name">${escapeHtml(data.userName)}${data.isAdmin ? ' · 部活管理者' : ''}</div><div class="person-detail">${escapeHtml(currentMember?.part || 'パート未設定')} · ${currentMember?.grade ? `${currentMember.grade}年生` : '学年未設定'}</div></div></div></div></section>
          ${data.isAdmin ? `<button type="button" class="settings-action" data-action="open-admin"><span class="contact-option-icon">⚙</span><span class="settings-action-main"><span class="settings-action-title">管理者画面</span><br><span class="settings-action-note">部員・連絡・団体の管理</span></span>${pendingCount ? `<span class="nav-badge">${pendingCount}</span>` : ''}<span aria-hidden="true">→</span></button>` : ''}
          <button type="button" class="settings-action" data-action="copy-invite-link"><span class="contact-option-icon">↗</span><span class="settings-action-main"><span class="settings-action-title">部員招待</span><br><span class="settings-action-note">共有シートから招待リンクを送る</span></span><span aria-hidden="true">→</span></button>
          <button type="button" class="settings-action" data-action="tutorial-restart"><span class="contact-option-icon">▷</span><span class="settings-action-main"><span class="settings-action-title">チュートリアルをもう一度見る</span><br><span class="settings-action-note">Tuttiの基本的な使い方を確認</span></span><span aria-hidden="true">→</span></button>
          <a class="settings-action" href="https://romantic-search-074.notion.site/Tutti-4276e23430d980e68453f152e8a993a6?source=copy_link" target="_blank" rel="noopener noreferrer"><span class="contact-option-icon">ⓘ</span><span class="settings-action-main"><span class="settings-action-title">使い方ガイド・お問い合わせ</span><br><span class="settings-action-note">Tuttiの使い方やサポートを確認する</span></span><span aria-hidden="true">↗</span></a>
          <button type="button" class="settings-action" data-action="open-group-switcher"><span class="contact-option-icon">⌄</span><span class="settings-action-main"><span class="settings-action-title">所属グループ</span><br><span class="settings-action-note">グループの切替・新しい団体への参加</span></span><span aria-hidden="true">→</span></button>
          <button type="button" class="settings-action" data-auth-action="sign-out"><span class="contact-option-icon">↪</span><span class="settings-action-main"><span class="settings-action-title">ログアウト</span><br><span class="settings-action-note">このアカウントからログアウトする</span></span></button>
        </div>`;
    }
    const coachmarkStorageKey = () => `tutti.tutorial.completed.${data.userId}.${data.schoolId}`;
    function coachmarkIsComplete() {
      try { return localStorage.getItem(coachmarkStorageKey()) === '1'; }
      catch (error) { console.warn('Could not read tutorial completion state', error); return false; }
    }
    function clearCoachmarkTarget() {
      if (coachmarkTarget) coachmarkTarget.classList.remove('coach-highlight');
      document.querySelector('.bottom-nav')?.classList.remove('coach-nav-on-top');
      modalBackdrop.classList.remove('coach-on-top');
      coachmarkTarget = null;
    }
    function positionCoachmark() {
      const tooltip = document.getElementById('coachTooltip');
      if (!coachmark.active || tooltip.hidden) return;
      if (!coachmarkTarget) {
        tooltip.classList.add('centered');
        return;
      }
      tooltip.classList.remove('centered');
      const rect = coachmarkTarget.getBoundingClientRect();
      const width = tooltip.offsetWidth;
      const height = tooltip.offsetHeight;
      const left = Math.max(16, Math.min(window.innerWidth - width - 16, rect.left + rect.width / 2 - width / 2));
      const below = rect.bottom + height + 18 <= window.innerHeight;
      const top = below ? rect.bottom + 14 : Math.max(16, rect.top - height - 14);
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    }
    function renderCoachmark() {
      const backdrop = document.getElementById('coachBackdrop');
      const tooltip = document.getElementById('coachTooltip');
      clearCoachmarkTarget();
      if (!coachmark.active) {
        backdrop.hidden = true;
        tooltip.hidden = true;
        return;
      }
      const showingContactMenu = coachmark.stage === 'contact-menu';
      backdrop.hidden = showingContactMenu;
      tooltip.hidden = false;
      tooltip.style.left = '';
      tooltip.style.top = '';
      const copy = coachmark.stage === 'theme'
        ? { title: 'まずは学校の色に着せ替えよう！', body: '好きなテーマカラーをタップすると、アプリ全体があなたの部活カラーに変わります！' }
        : coachmark.stage === 'contact-button'
          ? { title: '真ん中の『＋連絡』を押してみよう！', body: '部活の連絡はすべてこのボタンから送れます。まずはタップしてみてください！' }
          : coachmark.stage === 'contact-menu'
            ? { title: 'ワンタップでいろんな連絡が送れます！', body: '『遅刻・欠席連絡』『購入・修理希望』『落とし物を報告』など、部活でよく使う連絡がここにまとまっています。' }
            : {};
      let actions = '<button type="button" class="coach-skip" data-coach-action="skip">スキップ</button>';
      if (coachmark.stage === 'contact-menu') {
        actions += '<button type="button" class="primary-button" data-coach-action="next">次へ</button>';
      }
      if (coachmark.step === 3) {
        actions = '<button type="button" class="line-share-button" data-coach-action="line">LINEで幹部に送る</button><button type="button" class="secondary-button" data-coach-action="done">完了して始める</button>';
      }
      const completionTitle = '準備完了！まずは幹部（2〜3人）に送ってみよう！';
      const completionBody = '色も変わって使い方もバッチリ！まずは部長やパートリーダーにLINEで送って、一緒に触ってみましょう。';
      tooltip.innerHTML = `<div class="coach-progress">${coachmark.step}/3</div><h2 class="coach-title" id="coachTitle">${coachmark.step === 3 ? completionTitle : copy.title}</h2><p class="coach-copy">${coachmark.step === 3 ? completionBody : copy.body}</p><div class="coach-actions">${actions}</div>`;
      const selector = coachmark.stage === 'theme'
        ? '#themeColorSection'
        : coachmark.stage === 'contact-button'
          ? '#coachContactButton'
          : coachmark.stage === 'contact-menu'
            ? '#modal'
            : '';
      coachmarkTarget = selector ? document.querySelector(selector) : null;
      if (coachmarkTarget) {
        coachmarkTarget.classList.add('coach-highlight');
        if (selector === '#coachContactButton') document.querySelector('.bottom-nav')?.classList.add('coach-nav-on-top');
        coachmarkTarget.scrollIntoView({ block: 'center', behavior: 'smooth' });
      } else if (selector) {
        console.error(`Tutorial target not found: ${selector}`);
      }
      if (showingContactMenu) modalBackdrop.classList.add('coach-on-top');
      requestAnimationFrame(() => requestAnimationFrame(positionCoachmark));
    }
    function startCoachmark() {
      clearTimeout(coachmarkTransitionTimer);
      coachmark = { active: true, step: data.isAdmin ? 1 : 2, stage: data.isAdmin ? 'theme' : 'contact-button' };
      activePage = data.isAdmin ? 'admin' : 'home';
      render();
      renderCoachmark();
    }
    function setCoachmarkStep(step, stage = '') {
      clearTimeout(coachmarkTransitionTimer);
      coachmark.step = step;
      coachmark.stage = stage;
      if (step === 2) activePage = 'home';
      if (step === 3) activePage = 'settings';
      if (step === 3) closeModal();
      render();
      renderCoachmark();
    }
    function finishCoachmark() {
      clearTimeout(coachmarkTransitionTimer);
      if (coachmark.stage === 'contact-menu') closeModal();
      try { localStorage.setItem(coachmarkStorageKey(), '1'); }
      catch (error) { console.error('Could not save tutorial completion state', error); showToast('チュートリアルの完了状態を保存できませんでした。'); }
      clearCoachmarkTarget();
      coachmark = { active: false, step: 0, stage: '' };
      renderCoachmark();
    }
    function invitationUrl() {
      if (!/^[0-9A-F]{12}$/.test(data.inviteCode || '')) throw new Error('招待コードが設定されていません。');
      const url = new URL(window.location.origin);
      url.searchParams.set('invite', data.inviteCode);
      return url.toString();
    }
    async function copyInvitationLink(url) {
      if (!navigator.clipboard?.writeText) {
        showToast('コピーできません。招待リンクを画面から選択してコピーしてください。');
        if (!coachmark.active) openModal('部員招待リンク', `<div class="field"><label for="inviteLinkFallback">招待リンク</label><input id="inviteLinkFallback" readonly value="${escapeHtml(url)}"></div>`);
        return false;
      }
      try {
        await navigator.clipboard.writeText(url);
        showToast('招待リンクをコピーしました');
        return true;
      } catch (error) {
        console.error('Could not copy invitation link', error);
        showToast('招待リンクをコピーできませんでした。ブラウザの権限をご確認ください。');
        if (!coachmark.active) openModal('部員招待リンク', `<div class="field"><label for="inviteLinkFallback">招待リンク</label><input id="inviteLinkFallback" readonly value="${escapeHtml(url)}"></div>`);
        return false;
      }
    }
    function shareInvitation() {
      let url;
      try { url = invitationUrl(); }
      catch (error) { showToast(error.message); return; }
      const title = 'Tuttiへの招待';
      const text = '部活の連絡・備品管理アプリ「Tutti」に参加してください。';
      if (navigator.share) {
        try {
          navigator.share({ title, text, url })
            .then(() => showToast('招待リンクを共有しました'))
            .catch(error => {
              if (error.name !== 'AbortError') {
                console.error('Could not share invitation link', error);
                showToast('共有シートを開けませんでした');
              }
            });
        } catch (error) {
          console.error('Could not open invitation share sheet', error);
          showToast('共有シートを開けませんでした');
        }
        return;
      }
      copyInvitationLink(url);
    }
    function shareInvitationToLine() {
      let url;
      try { url = invitationUrl(); }
      catch (error) { showToast(error.message); return; }
      const message = `部活の連絡・備品管理アプリ『Tutti』試してみない？まずは幹部で触ってみよう！ ${url}`;
      const link = document.createElement('a');
      link.href = `https://line.me/R/msg/text/?${encodeURIComponent(message)}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    window.addEventListener('resize', positionCoachmark);
    document.addEventListener('scroll', positionCoachmark, true);
    function openOwnProfileEditor() {
      const member = data.members.find(item => item.id === data.userId);
      const [primaryPart = '', secondaryPart = ''] = splitPartValues(member?.part || '');
      openModal('マイページを編集', `<form id="ownProfileForm" class="field-grid"><div class="field full"><label for="ownProfileName">氏名</label><input id="ownProfileName" required maxlength="80" value="${escapeHtml(data.userName)}"></div>${partControlMarkup('ownProfilePartPrimary', 'メインパート', primaryPart)}${partControlMarkup('ownProfilePartSecondary', 'サブパート（任意）', secondaryPart)}<div class="field full"><label for="ownProfileGrade">現在の学年</label><select id="ownProfileGrade"><option value="">未設定</option><option value="1" ${member?.grade === 1 ? 'selected' : ''}>1年生</option><option value="2" ${member?.grade === 2 ? 'selected' : ''}>2年生</option><option value="3" ${member?.grade === 3 ? 'selected' : ''}>3年生</option></select></div><div class="field full"><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">変更を保存</button></div></div></form>`);
    }
    const accountDeletionReasons = [
      ['missing_features', '必要な機能が足りなかった'],
      ['difficult_to_use', '使い方が分かりにくかった'],
      ['infrequent_use', '利用する機会が少なかった'],
      ['switched_service', '他のサービスに移行する'],
      ['organization_closed', '団体・部活動を終了する'],
      ['other', 'その他']
    ];
    function openAccountDeletionStart() {
      const copy = data.isOwner
        ? `「${escapeHtml(data.schoolName)} ${escapeHtml(data.clubName)}」と、その団体の予定・連絡・楽譜・備品・設定・所属をすべて削除します。この団体にしか所属していない部員のアカウントも削除します。あなたが他団体に所属していない場合は、あなたのアカウントも削除されます。他団体にも所属する人のアカウントと他団体のデータは維持します。添付写真・音源も削除され、復元できません。`
        : 'この操作を行うと、アカウントとプロフィール、すべての団体への所属が削除され、ログインできなくなります。共有された予定や連絡は団体に残り、投稿者情報は匿名化されます。この操作は取り消せません。';
      openModal(data.isOwner ? '組織アカウントの削除確認' : 'アカウントの削除確認', `<form id="accountDeleteStartForm"><p class="account-delete-copy">${copy}</p><label class="recipient-row"><input type="checkbox" required><span>削除される情報と、取り消せないことを確認しました。</span></label><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="danger-button">${data.isOwner ? '組織削除の確認へ進む' : '削除手続きへ進む'}</button></div></form>`);
    }
    function openAccountDeletionFeedback() {
      const prompt = data.isOwner
        ? `団体名「${escapeHtml(data.schoolName)} ${escapeHtml(data.clubName)}」をそのまま入力してください`
        : `確認のため、氏名「${escapeHtml(data.userName)}」を入力してください`;
      openModal(data.isOwner ? '団体削除の理由と最終確認' : '退会理由と最終確認', `<form id="accountDeleteForm" class="field-grid"><div class="field full"><label>削除を決めた理由（必須）</label><div class="delete-reasons">${accountDeletionReasons.map(([value, label]) => `<label class="delete-reason"><input type="radio" name="deletionReason" value="${value}" required><span>${label}</span></label>`).join('')}</div></div><div class="field full"><label for="deletionDetails">差し支えなければ、詳しい理由をお聞かせください（任意）</label><textarea id="deletionDetails" maxlength="1000" placeholder="改善の参考にさせていただきます"></textarea><div class="panel-note">回答はアカウント情報と紐づけずに保存します。個人情報は入力しないでください。</div></div><div class="field full"><label for="deletionConfirmName">${prompt}</label><input id="deletionConfirmName" required autocomplete="off"></div><div class="field full"><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="danger-button">${data.isOwner ? '団体と全データを完全に削除する' : 'アカウントを完全に削除する'}</button></div></div></form>`);
    }
    function openEquipmentItemModal(item = null) {
      openModal(item ? '備品を編集' : '備品を追加', `<form id="equipItemForm" data-id="${item ? escapeHtml(item.id) : ''}" class="field-grid"><div class="field full"><label for="equipName">備品名</label><input id="equipName" required maxlength="40" autocomplete="off" value="${item ? escapeHtml(item.name) : ''}" placeholder="例：譜面台、メトロノーム"></div><div class="field full"><label for="equipTotal">持っている個数</label><input id="equipTotal" type="number" inputmode="numeric" min="1" max="9999" required value="${item ? item.total_count : ''}" placeholder="例：20"></div><div class="field full"><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">${item ? '変更を保存' : '追加する'}</button></div></div>${item ? `<div class="field full" style="border-top:1px solid var(--line);padding-top:14px"><button type="button" class="danger-button" data-action="equip-delete" data-item-id="${escapeHtml(item.id)}">この備品を削除</button></div>` : ''}</form>`);
      document.getElementById('equipName')?.focus();
    }
    function openEquipmentBorrow(item) {
      const free = equipmentFree(item);
      const defaultPart = ((data.groups || []).find(group => group.id === data.schoolId)?.part || '').split(' / ')[0];
      openModal(`${escapeHtml(item.name)}を借りる`, `<form id="equipBorrowForm" data-id="${escapeHtml(item.id)}" data-name="${escapeHtml(item.name)}" class="field-grid"><div class="field"><label for="equipQty">借りる個数（最大${free}個）</label><input id="equipQty" type="number" inputmode="numeric" min="1" max="${free}" required value="1"></div>${partControlMarkup('equipPart', 'パート', defaultPart, { required: true, maxLength: 40 })}<div class="field full"><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">借りる</button></div></div></form>`);
    }
    function openGroupSwitcher() {
      const options = (data.groups || []).map(group => `<button type="button" class="group-picker-item ${group.id===data.schoolId?'active':''}" data-action="switch-group" data-school-id="${escapeHtml(group.id)}"><span class="club-avatar">${escapeHtml(initials(group.schoolName))}</span><span><strong>${escapeHtml(group.clubName)}</strong><br><span class="panel-note">${escapeHtml(group.schoolName)} · ${group.isAdmin?'管理者':'部員'}</span></span></button>`).join('');
      openModal('所属グループを選択', `<div class="group-picker">${options || '<div class="empty-state">参加中の団体はありません。</div>'}</div><div class="nav-divider"></div><form id="joinGroupForm" class="field-grid"><div class="field full"><label for="joinGroupInviteCode">別の団体に参加</label><input id="joinGroupInviteCode" name="inviteCode" autocomplete="off" autocapitalize="characters" minlength="12" maxlength="12" pattern="[A-Fa-f0-9]{12}" placeholder="12桁の招待コード" required></div><div class="field full"><button type="submit" class="secondary-button">＋ グループに参加</button></div></form>`);
    }
    function formMarkup(type) {
      if (type === 'absence') return `<form id="absenceForm"><div class="field"><label>連絡内容</label><div class="reason-options"><button type="button" class="reason-option kind-option ${absenceKind==='欠席'?'selected':''}" data-kind="欠席">欠席</button><button type="button" class="reason-option kind-option ${absenceKind==='遅刻'?'selected':''}" data-kind="遅刻">遅刻</button><button type="button" class="reason-option kind-option ${absenceKind==='早退'?'selected':''}" data-kind="早退">早退</button></div></div><div class="field" style="margin-top:15px"><label>理由</label><div class="reason-options" id="reasonOptions">${['他部活への参加','家の用事','習い事','体調不良','公欠','その他'].map(reason => `<button type="button" class="reason-option ${reason===selectedReason?'selected':''}" data-reason="${reason}">${reason}</button>`).join('')}</div></div><div class="field" style="margin-top:17px"><label>対象日</label><input name="date" type="date" required value="${dayKey(new Date())}"></div><div class="field" id="arrivalField" style="margin-top:17px" ${absenceKind==='欠席'?'hidden':''}><label id="arrivalLabel">${absenceKind==='早退'?'早退予定時刻':'到着予定時刻'}</label><div class="clock-area" id="clockArea"></div></div><div class="field" style="margin-top:16px"><label for="absenceNote">補足</label><textarea id="absenceNote" placeholder="必要な連絡があれば入力してください"></textarea></div><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">連絡を送信</button></div></form>`;
      if (type === 'purchase') return `<form id="purchaseForm" class="field-grid"><div class="field full"><label for="purchaseTitle">希望する物品・修理</label><input id="purchaseTitle" required placeholder="例：譜面台の修理"></div><div class="field"><label for="purchaseCategory">種類</label><select id="purchaseCategory"><option>購入希望</option><option>修理希望</option></select></div><div class="field"><label for="purchaseUrgency">希望時期</label><select id="purchaseUrgency"><option>急ぎではない</option><option>なるべく早く</option><option>今週中</option></select></div><div class="field full"><label for="purchaseBody">詳細</label><textarea id="purchaseBody" placeholder="数量、状態、必要な理由など"></textarea></div><div class="field full"><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">希望を送信</button></div></div></form>`;
      return `<form id="lostForm" class="field-grid"><div class="field full"><label for="lostTitle">落とし物・拾得物</label><input id="lostTitle" required placeholder="例：黒い譜面ファイル"></div><div class="field full"><label for="lostPlace">場所・状況</label><textarea id="lostPlace" placeholder="見つけた場所、特徴など"></textarea></div><div class="field full"><label for="lostPhoto">写真を添付</label><input id="lostPhoto" type="file" accept="image/*"><img id="lostPreview" alt="写真プレビュー" style="display:none;max-width:100%;max-height:180px;object-fit:contain;border-radius:8px"></div><div class="field full"><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">報告を送信</button></div></div></form>`;
    }
    function renderClock(key) {
      const clock = clocks[key];
      const area = clock && document.getElementById(clock.area);
      if (!area) return;
      const C = 125;
      const place = (label, radius, degree, attr, selected) => {
        const rad = (degree - 90) * Math.PI / 180;
        return `<button type="button" class="clock-number ${selected ? 'selected' : ''}" data-clock="${key}" ${attr} style="left:${(C + Math.cos(rad) * radius).toFixed(1)}px;top:${(C + Math.sin(rad) * radius).toFixed(1)}px">${label}</button>`;
      };
      const numbers = [];
      let handAngle = null, handLength = 0;
      if (clock.step === 'hour') {
        for (let n = 1; n <= 12; n++) numbers.push(place(n, 102, (n % 12) * 30, `data-clock-hour="${n}"`, clock.hour === n));
        for (let n = 13; n <= 24; n++) numbers.push(place(n, 64, (n % 12) * 30, `data-clock-hour="${n % 24}"`, clock.hour === n % 24));
        if (clock.hour !== null) { handAngle = (clock.hour % 12) * 30; handLength = clock.hour >= 1 && clock.hour <= 12 ? 102 : 64; }
      } else {
        for (let m = 0; m < 60; m += 5) numbers.push(place(String(m).padStart(2, '0'), 100, m * 6, `data-clock-minute="${m}"`, clock.minute === m));
        if (clock.minute !== null) { handAngle = clock.minute * 6; handLength = 100; }
      }
      const hand = handAngle === null ? '' : `<div class="clock-hand" style="height:${handLength}px;transform:rotate(${handAngle}deg)"></div>`;
      const hourText = clock.hour === null ? '--' : String(clock.hour).padStart(2, '0');
      const minuteText = clock.minute === null ? '--' : String(clock.minute).padStart(2, '0');
      const ampm = clock.hour === null ? '' : (clock.hour < 12 ? '午前' : '午後');
      area.innerHTML = `<div class="clock-readout"><span class="clock-ampm">${ampm}</span><button type="button" class="clock-part ${clock.step === 'hour' ? 'active' : ''}" data-clock="${key}" data-clock-step="hour">${hourText}</button><span class="clock-colon">:</span><button type="button" class="clock-part ${clock.step === 'minute' ? 'active' : ''}" data-clock="${key}" data-clock-step="minute">${minuteText}</button></div>`
        + `<div class="clock-dial">${clock.step === 'hour' ? '<div class="clock-inner"></div>' : ''}${hand}<div class="clock-center"></div>${numbers.join('')}</div>`;
    }
    function openAbsence(asSheet = false) {
      selectedReason = '体調不良';
      absenceKind = '欠席';
      Object.assign(clocks.arrival, { hour: null, minute: null, step: 'hour' });
      if (asSheet) openBottomSheet('欠席・遅刻・早退連絡', formMarkup('absence'));
      else openModal('欠席・遅刻・早退連絡', formMarkup('absence'));
      renderClock('arrival');
      document.getElementById('arrivalField').hidden = absenceKind === '欠席';
      document.getElementById('arrivalLabel').textContent = absenceKind === '早退' ? '早退予定時刻' : '到着予定時刻';
    }
    document.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.isComposing && event.target.classList && event.target.classList.contains('menu-title')) event.preventDefault();
    });
    function timeRangeLabel(start, end) {
      return start && end ? `${start}–${end}` : start ? `${start}〜` : end ? `〜${end}` : '';
    }
    function pickKeyOf(key) { return key === 'create' ? 'pickCreate' : 'pickEdit'; }
    function draftSlot(draft, target) {
      if (target === 'start' || target === 'end') return { obj: draft, key: target };
      const match = /^i(\d+)([se])$/.exec(target || '');
      if (!match || !draft.items[Number(match[1])]) return null;
      return { obj: draft.items[Number(match[1])], key: match[2] === 's' ? 'start' : 'end' };
    }
    function syncScheduleDraft(key) {
      const draft = scheduleDrafts[key];
      document.querySelectorAll(`#schedMenus-${key} .menu-title`).forEach(input => {
        const item = draft.items[Number(input.dataset.i)];
        if (item) item.title = input.value;
      });
    }
    function hasNewEventDraftContent(draft) {
      return Boolean(draft.title.trim() || draft.place.trim() || draft.detail.trim()
        || draft.date !== draft.defaultDate || draft.schedule.start !== '16:00'
        || draft.schedule.end || draft.schedule.items.length);
    }
    function newEventDraftSnapshot() {
      syncScheduleDraft('create');
      const form = document.getElementById('eventForm');
      if (form) {
        newEventDraft.date = document.getElementById('eventDate').value;
        newEventDraft.title = document.getElementById('eventTitle').value;
        newEventDraft.place = document.getElementById('eventPlace').value;
        newEventDraft.detail = document.getElementById('eventDetail').value;
      }
      return {
        ...newEventDraft,
        schedule: {
          start: scheduleDrafts.create.start,
          end: scheduleDrafts.create.end,
          items: scheduleDrafts.create.items.map(item => ({
            title: item.title,
            start: item.start,
            end: item.end
          }))
        }
      };
    }
    function saveNewEventDraft(key, draft) {
      if (!key || !newEventDraftReady) return;
      if (!hasNewEventDraftContent(draft)) {
        eventDraftStorage.remove(key);
        if (key === activeNewEventDraftKey) {
          newEventDraftRestored = false;
          updateNewEventDraftNotice();
        }
        return;
      }
      eventDraftStorage.save(key, draft);
    }
    function queueNewEventDraftSave() {
      if (!newEventDraftReady || !activeNewEventDraftKey) return;
      pendingNewEventDraftSave = {
        key: activeNewEventDraftKey,
        draft: newEventDraftSnapshot()
      };
      clearTimeout(newEventDraftSaveTimer);
      newEventDraftSaveTimer = setTimeout(() => {
        const pending = pendingNewEventDraftSave;
        pendingNewEventDraftSave = null;
        newEventDraftSaveTimer = null;
        if (pending) saveNewEventDraft(pending.key, pending.draft);
      }, 300);
    }
    function flushNewEventDraftSave() {
      if (newEventDraftReady && document.getElementById('eventForm')) {
        pendingNewEventDraftSave = {
          key: activeNewEventDraftKey,
          draft: newEventDraftSnapshot()
        };
      }
      if (!pendingNewEventDraftSave) return;
      clearTimeout(newEventDraftSaveTimer);
      const pending = pendingNewEventDraftSave;
      pendingNewEventDraftSave = null;
      newEventDraftSaveTimer = null;
      saveNewEventDraft(pending.key, pending.draft);
    }
    function updateNewEventDraftNotice() {
      const notice = document.getElementById('eventDraftNotice');
      if (!notice) return;
      notice.innerHTML = newEventDraftRestored
        ? '<span>下書きを復元しました</span><button type="button" class="quiet-button" data-action="discard-event-draft">破棄</button>'
        : '';
      notice.hidden = !newEventDraftRestored;
    }
    function ensureNewEventDraftLoaded() {
      const key = data.schoolId ? eventDraftStorage.key(data.schoolId) : '';
      if (key === activeNewEventDraftKey && newEventDraftReady) return;
      flushNewEventDraftSave();
      activeNewEventDraftKey = key;
      newEventDraft = freshNewEventDraft();
      scheduleDrafts.create = freshScheduleDraft();
      newEventDraftRestored = false;
      newEventDraftReady = false;
      if (!key) return;
      const saved = eventDraftStorage.load(key);
      if (saved && hasNewEventDraftContent(saved)) {
        newEventDraft = {
          defaultDate: saved.defaultDate,
          date: saved.date,
          title: saved.title,
          place: saved.place,
          detail: saved.detail
        };
        scheduleDrafts.create = {
          start: saved.schedule.start,
          end: saved.schedule.end,
          items: saved.schedule.items.map(item => ({ ...item })),
          picker: null
        };
        newEventDraftRestored = true;
      } else if (saved) {
        eventDraftStorage.remove(key);
      }
      newEventDraftReady = true;
    }
    function clearNewEventDraft() {
      if (newEventDraftSaveTimer) clearTimeout(newEventDraftSaveTimer);
      if (pendingNewEventDraftSave?.key === activeNewEventDraftKey) pendingNewEventDraftSave = null;
      newEventDraftSaveTimer = null;
      if (activeNewEventDraftKey) eventDraftStorage.remove(activeNewEventDraftKey);
      newEventDraft = freshNewEventDraft();
      scheduleDrafts.create = freshScheduleDraft();
      newEventDraftRestored = false;
      const form = document.getElementById('eventForm');
      if (form) {
        document.getElementById('eventDate').value = newEventDraft.date;
        document.getElementById('eventTitle').value = '';
        document.getElementById('eventPlace').value = '';
        document.getElementById('eventDetail').value = '';
        renderScheduleEditor('create');
      }
      updateNewEventDraftNotice();
    }
    function renderScheduleEditor(key) {
      const draft = scheduleDrafts[key];
      const timesBox = document.getElementById(`schedTimes-${key}`);
      const menusBox = document.getElementById(`schedMenus-${key}`);
      if (!timesBox || !menusBox) return;
      const chip = (target, label, value) => `<button type="button" class="time-chip ${value ? '' : 'empty'} ${draft.picker === target ? 'active' : ''}" data-action="sched-pick" data-sched="${key}" data-target="${target}"><span>${label}</span><strong>${value || '--:--'}</strong></button>`;
      const picker = `<div class="sched-picker"><div class="clock-area" id="pick-${key}"></div><div class="sched-picker-actions"><button type="button" class="quiet-button" data-action="sched-pick-clear" data-sched="${key}">この時刻を消す</button><button type="button" class="primary-button" data-action="sched-pick-ok" data-sched="${key}">決定</button></div></div>`;
      const frameOpen = draft.picker === 'start' || draft.picker === 'end';
      timesBox.innerHTML = `<div class="sched-times">${chip('start', '開始', draft.start)}<span class="panel-note">〜</span>${chip('end', '終了', draft.end)}</div>${frameOpen ? picker : ''}`;
      menusBox.innerHTML = draft.items.map((item, index) => `<div class="menu-row"><input class="menu-title" data-i="${index}" maxlength="60" autocomplete="off" placeholder="メニュー名（例：基礎練習）" value="${escapeHtml(item.title)}">${chip(`i${index}s`, '開始', item.start)}${chip(`i${index}e`, '終了', item.end)}<button type="button" class="icon-button" data-action="sched-menu-remove" data-sched="${key}" data-i="${index}" aria-label="このメニューを削除">×</button></div>${!frameOpen && draft.picker && new RegExp(`^i${index}[se]$`).test(draft.picker) ? picker : ''}`).join('')
        + `<button type="button" class="secondary-button" style="margin-top:6px" data-action="sched-menu-add" data-sched="${key}">＋　メニューを追加</button>`;
      if (draft.picker) renderClock(pickKeyOf(key));
    }
    function openSchedulePicker(key, target) {
      syncScheduleDraft(key);
      const draft = scheduleDrafts[key];
      if (draft.picker === target) { draft.picker = null; renderScheduleEditor(key); return; }
      const slot = draftSlot(draft, target);
      if (!slot) return;
      const current = slot.obj[slot.key];
      const [hour, minute] = current ? current.split(':').map(Number) : [null, null];
      Object.assign(clocks[pickKeyOf(key)], { hour, minute, step: 'hour' });
      draft.picker = target;
      renderScheduleEditor(key);
    }
    function commitSchedulePicker(key) {
      const draft = scheduleDrafts[key];
      const clock = clocks[pickKeyOf(key)];
      const slot = draftSlot(draft, draft.picker);
      if (!slot) return;
      if (clock.hour === null) { showToast('時を選んでください'); return; }
      slot.obj[slot.key] = `${String(clock.hour).padStart(2, '0')}:${String(clock.minute ?? 0).padStart(2, '0')}`;
      draft.picker = null;
      renderScheduleEditor(key);
      if (key === 'create') queueNewEventDraftSave();
    }
    function buildSchedulePayload(key, fields) {
      syncScheduleDraft(key);
      const draft = scheduleDrafts[key];
      if (draft.start && draft.end && draft.end <= draft.start) throw new Error('終了時刻は開始時刻より後にしてください。');
      const items = [];
      draft.items.forEach((item, index) => {
        const title = item.title.trim();
        if (!title && !item.start && !item.end) return;
        if (!title) throw new Error(`${index + 1}行目のメニュー名を入力してください。`);
        if (item.start && item.end && item.end <= item.start) throw new Error(`「${title}」の終了時刻は開始時刻より後にしてください。`);
        items.push({ title, start: item.start, end: item.end });
      });
      return { p_id: fields.id || null, p_school_id: data.schoolId, p_title: fields.title, p_location: fields.place, p_content: fields.detail, p_date: fields.date, p_start: draft.start, p_end: draft.end, p_items: items };
    }
    /* ===== カレンダー連携（.icsダウンロード / Googleカレンダーに追加） ===== */
    const calPad = n => String(n).padStart(2, '0');
    const calKey = event => event.id || `${event.date}|${event.time}|${event.title}`;
    // 予定の日時を、日本時間のまま「開始・終了」に変換する（時刻なしは終日、終了なしは1時間）
    function calEventRange(event) {
      const [y, m, d] = String(event.date).split('-').map(Number);
      const startMatch = /(\d{1,2}):(\d{2})/.exec(event.time || '');
      if (!startMatch) {
        const next = new Date(Date.UTC(y, m - 1, d + 1));
        return { allDay: true, start: `${y}${calPad(m)}${calPad(d)}`, end: `${next.getUTCFullYear()}${calPad(next.getUTCMonth() + 1)}${calPad(next.getUTCDate())}` };
      }
      const startMs = Date.UTC(y, m - 1, d, Number(startMatch[1]), Number(startMatch[2]));
      let endMs = startMs + 60 * 60 * 1000;
      const endMatch = /(\d{1,2}):(\d{2})/.exec(event.endTime || '');
      if (endMatch) {
        const candidate = Date.UTC(y, m - 1, d, Number(endMatch[1]), Number(endMatch[2]));
        if (candidate > startMs) endMs = candidate;
      }
      const stamp = ms => { const t = new Date(ms); return `${t.getUTCFullYear()}${calPad(t.getUTCMonth() + 1)}${calPad(t.getUTCDate())}T${calPad(t.getUTCHours())}${calPad(t.getUTCMinutes())}00`; };
      const JST = 9 * 60 * 60 * 1000;
      return { allDay: false, start: stamp(startMs), end: stamp(endMs), startUtc: stamp(startMs - JST) + 'Z', endUtc: stamp(endMs - JST) + 'Z' };
    }
    function calEventDescription(event) {
      const lines = [];
      if (event.detail) lines.push(event.detail);
      const menus = (event.items || []).map(item => `${[item.start, item.end].filter(Boolean).join('–')} ${item.title}`.trim());
      if (menus.length) lines.push('', '【タイムテーブル】', ...menus);
      return lines.join('\n');
    }
    function calEscape(text) {
      return String(text || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    }
    // iCalendarの決まり（1行75バイトまで）に合わせて折り返す。日本語はバイト数で数える
    function calFold(line) {
      const encoder = new TextEncoder();
      const out = []; let current = '', bytes = 0;
      for (const ch of line) {
        const size = encoder.encode(ch).length;
        if (bytes + size > 73) { out.push(current); current = ' ' + ch; bytes = 1 + size; }
        else { current += ch; bytes += size; }
      }
      out.push(current);
      return out.join('\r\n');
    }
    function buildEventIcs(event) {
      const range = calEventRange(event);
      const now = new Date();
      const dtstamp = `${now.getUTCFullYear()}${calPad(now.getUTCMonth() + 1)}${calPad(now.getUTCDate())}T${calPad(now.getUTCHours())}${calPad(now.getUTCMinutes())}${calPad(now.getUTCSeconds())}Z`;
      const lines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tutti//Practice Schedule//JA', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${calKey(event).replace(/[^A-Za-z0-9-]/g, '')}-${range.start}@tutti`,
        `DTSTAMP:${dtstamp}`,
        range.allDay ? `DTSTART;VALUE=DATE:${range.start}` : `DTSTART:${range.startUtc}`,
        range.allDay ? `DTEND;VALUE=DATE:${range.end}` : `DTEND:${range.endUtc}`,
        `SUMMARY:${calEscape(event.title)}`
      ];
      if (event.place) lines.push(`LOCATION:${calEscape(event.place)}`);
      const description = calEventDescription(event);
      if (description) lines.push(`DESCRIPTION:${calEscape(description)}`);
      lines.push('END:VEVENT', 'END:VCALENDAR');
      return lines.map(calFold).join('\r\n') + '\r\n';
    }
    function downloadEventIcs(event) {
      const blob = new Blob([buildEventIcs(event)], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeTitle = String(event.title || 'event').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 30);
      link.href = url; link.download = `tutti-${event.date}-${safeTitle}.ics`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }
    function googleCalendarUrl(event) {
      const range = calEventRange(event);
      const query = [
        'action=TEMPLATE',
        `text=${encodeURIComponent(event.title || '')}`,
        `dates=${range.start}/${range.end}`,
        `details=${encodeURIComponent(calEventDescription(event))}`,
        `location=${encodeURIComponent(event.place || '')}`,
        'ctz=Asia%2FTokyo'
      ];
      return `https://calendar.google.com/calendar/render?${query.join('&')}`;
    }
    function calendarAddMarkup(event) {
      if (!event || !event.date) return '';
      try {
        return `<div class="cal-add"><button type="button" data-cal-ics="${escapeHtml(calKey(event))}">📥 .icsをダウンロード</button><a href="${escapeHtml(googleCalendarUrl(event))}" target="_blank" rel="noopener noreferrer">📅 Googleカレンダーに追加</a></div>`;
      } catch { return ''; }
    }
    document.addEventListener('click', event => {
      const button = event.target.closest && event.target.closest('[data-cal-ics]');
      if (!button) return;
      const found = data.events.find(item => calKey(item) === button.dataset.calIcs);
      if (!found) { showToast('予定が見つかりませんでした'); return; }
      downloadEventIcs(found);
      showToast('カレンダー用ファイル（.ics）をダウンロードしました');
    });
    function practiceCardMarkup(event, options = {}) {
      const range = timeRangeLabel(event.time, event.endTime);
      const menus = (event.items || []).map(item => {
        const itemRange = timeRangeLabel(item.start, item.end);
        return `<div class="menu-card">${itemRange ? `<div class="menu-card-time">${escapeHtml(itemRange)}</div>` : ''}<div class="menu-card-title">${escapeHtml(item.title)}</div></div>`;
      }).join('');
      return `<div class="practice-card">${options.closeId ? `<button type="button" class="practice-close" data-action="toggle-event" data-id="${escapeHtml(options.closeId)}">閉じる</button>` : ''}<div class="practice-date">${escapeHtml(dateLabel(event.date))}</div><div class="practice-title">${escapeHtml(event.title)}</div><div class="practice-meta">${range ? `<span>◷ ${escapeHtml(range)}</span>` : ''}${event.place ? `<span>⌖ ${escapeHtml(event.place)}</span>` : ''}</div>${event.detail ? `<div class="practice-detail">${escapeHtml(event.detail)}</div>` : ''}${menus ? `<div class="timetable">${menus}</div>` : ''}${calendarAddMarkup(event)}</div>`;
    }
    async function readScheduleRows(schoolId) {
      const columns = 'id, title, content, starts_at, ends_at, location';
      let result = await supabaseClient.from('schedules').select(`${columns}, starts_time_set`).eq('school_id', schoolId).order('starts_at');
      if (result.error && result.error.code === '42703') result = await supabaseClient.from('schedules').select(columns).eq('school_id', schoolId).order('starts_at');
      return readRows(Promise.resolve(result), 'schedules');
    }
    function openSongModal(song = null) {
      const editing = Boolean(song);
      openModal(editing?'曲を編集':'ライブラリに曲を追加', `<form id="songForm" class="field-grid"><div class="field full"><label for="songTitle">曲名</label><input id="songTitle" required value="${escapeHtml(song?.title||'')}" placeholder="例：宝島"></div><div class="field full"><label for="songByline">作曲・編曲者</label><input id="songByline" required value="${escapeHtml(song?.byline||'')}" placeholder="作曲者 / 編曲者"></div><div class="field full"><label for="songSort">並び替え用の読み（ローマ字）</label><input id="songSort" value="${escapeHtml(song?.sortKey||'')}" placeholder="例：Takarajima"></div><div class="field full"><label for="songDrive">Google Driveの楽譜URL</label><input id="songDrive" type="url" value="${escapeHtml(song?.drive||'')}" placeholder="https://drive.google.com/..."></div><div class="field full"><label for="songYoutube">YouTube参考音源URL</label><input id="songYoutube" type="url" value="${escapeHtml(song?.youtube||'')}" placeholder="https://www.youtube.com/..."></div><div class="field full"><label>音源ファイルのアップロード</label><div class="panel-note" style="margin-top:6px;padding:10px 12px;border:1px dashed var(--line);border-radius:10px;">サーバー強化中のため現在準備中です（リンク共有をご利用ください）</div></div><div class="field full"><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">保存</button></div></div></form>`);
    }
    function openMemberModal(member) {
      const [primaryPart = '', secondaryPart = ''] = splitPartValues(member.part || '');
      openModal('部員情報を編集', `<form id="memberForm" data-id="${escapeHtml(member.id)}" class="field-grid"><div class="field full"><label for="memberName">氏名</label><input id="memberName" required value="${escapeHtml(member.name)}"></div><div class="field"><label for="memberGrade">現在の学年</label><select id="memberGrade"><option value="" ${member.grade ? '' : 'selected'}>未設定</option><option value="1" ${member.grade===1?'selected':''}>1年生</option><option value="2" ${member.grade===2?'selected':''}>2年生</option><option value="3" ${member.grade===3?'selected':''}>3年生</option></select></div>${partControlMarkup('memberPartPrimary', 'メインパート', primaryPart)}${partControlMarkup('memberPartSecondary', 'サブパート（任意）', secondaryPart)}<div class="field full"><div class="panel-note">学年を変更すると、今日を新しい進級基準日にします。</div><div class="modal-footer"><button type="button" class="secondary-button" data-action="close-modal">キャンセル</button><button type="submit" class="primary-button">変更を保存</button></div></div></form>`);
    }
    async function manageMember(payload) {
      const { data: result, error } = await supabaseClient.functions.invoke('manage-member', { body: { schoolId: data.schoolId, ...payload } });
      if (error) throw error;
      if (result?.error) throw new Error(result.error);
      await loadWorkspace(currentSession.user);
      return result;
    }
    async function deleteMember(userId) {
      const member = data.members.find(item => item.id === userId);
      if (!member || member.id === data.userId) return;
      if (!window.confirm(`${member.name}さんを現在の団体から外します。他の団体に所属している場合、その所属とアカウントは維持されます。`)) return;
      const result = await manageMember({ action: 'delete', targetUserId: member.id });
      showToast(result.accountDeleted ? `${member.name}さんのアカウントを削除しました` : `${member.name}さんをこの団体から外しました`);
    }
    function openRequestForm(type, asSheet = false) {
      const titles = { absence: '欠席・遅刻・早退連絡', purchase: '購入・修理希望', lost: '落とし物を報告' };
      if (type === 'absence') openAbsence(asSheet);
      else if (asSheet) openBottomSheet(titles[type], formMarkup(type));
      else openModal(titles[type], formMarkup(type));
    }
    function openContactSheet() {
      openBottomSheet('連絡する', `<div class="contact-options">
        <button type="button" class="contact-option" data-form="absence"><span class="contact-option-icon">◷</span><span class="settings-action-main"><span class="settings-action-title">欠席・遅刻・早退連絡</span><br><span class="settings-action-note">今日や今後の練習について連絡する</span></span><span aria-hidden="true">→</span></button>
        <button type="button" class="contact-option" data-form="purchase"><span class="contact-option-icon">＋</span><span class="settings-action-main"><span class="settings-action-title">購入・修理希望</span><br><span class="settings-action-note">必要な備品や楽器の修理を依頼する</span></span><span aria-hidden="true">→</span></button>
        <button type="button" class="contact-option" data-form="lost"><span class="contact-option-icon">⌕</span><span class="settings-action-main"><span class="settings-action-title">落とし物を報告</span><br><span class="settings-action-note">落とした物・見つけた物を報告する</span></span><span aria-hidden="true">→</span></button>
      </div>`);
    }
    async function handleClick(event) {
      const target = event.target.closest('button, a, .calendar-day');
      if (!target) return;
      if (coachmark.active) {
        if (target.dataset.coachAction === 'skip') { finishCoachmark(); return; }
        if (target.dataset.coachAction === 'line') { shareInvitationToLine(); return; }
        if (target.dataset.coachAction === 'done') { finishCoachmark(); return; }
        if (coachmark.stage === 'contact-menu') {
          if (target.dataset.coachAction === 'next') { setCoachmarkStep(3, 'complete'); return; }
          return;
        }
        if (coachmark.stage === 'contact-button' && target.dataset.action === 'contact-sheet') {
          openContactSheet();
          coachmark.stage = 'contact-menu';
          renderCoachmark();
          return;
        }
        if (coachmark.stage !== 'theme') return;
      }
      if (target.dataset.action === 'show-attendance') { openTodayAttendance(); return; }
      if (target.dataset.toolView) {
        const previousView = tunerState.view;
        tunerState.view = target.dataset.toolView === 'tuner' ? 'tuner' : 'metronome';
        if (previousView === 'tuner' && tunerState.view !== 'tuner') stopTunerMic();
        renderTunerTool();
        if (tunerState.view === 'tuner' && !tunerState.micActive) startTunerMic();
        return;
      }
      if (target.dataset.metroStep) {
        if (metroHoldHandled) { metroHoldHandled = false; return; }
        setMetroBpm(tunerState.bpm + Number(target.dataset.metroStep)); return;
      }
      if (target.dataset.action === 'metro-start-stop' || target.dataset.action === 'metro-mini-toggle') {
        tunerState.scheduler ? stopMetronome() : startMetronome();
        return;
      }
      if (target.dataset.action === 'metro-tap') {
        const now = performance.now();
        tunerState.tapTimes = [...tunerState.tapTimes.filter(time => now - time < 2200), now].slice(-8);
        const intervals = tunerState.tapTimes.slice(1).map((time, index) => time - tunerState.tapTimes[index]).filter(interval => interval >= 240 && interval <= 2000).sort((a, b) => a - b);
        if (intervals.length) {
          const middle = Math.floor(intervals.length / 2);
          const median = intervals.length % 2 ? intervals[middle] : (intervals[middle - 1] + intervals[middle]) / 2;
          setMetroBpm(60000 / median);
        }
        return;
      }
      if (target.dataset.beats) {
        const beats = Number(target.dataset.beats);
        tunerState.accentPattern = beats === tunerState.beats && metroAccentPatterns[beats]
          ? (tunerState.accentPattern + 1) % metroAccentPatterns[beats].length
          : 0;
        tunerState.beats = beats;
        document.querySelectorAll('[data-beats]').forEach(button => button.classList.toggle('selected', Number(button.dataset.beats) === tunerState.beats));
        drawMetronomeBeats();
        return;
      }
      if (target.dataset.subdivision) { setSubdivision(target.dataset.subdivision); return; }
      if (target.dataset.action === 'metro-mini-bpm') { setMetroBpm(tunerState.bpm + 1); return; }
      if (target.dataset.action === 'tuner-a4-step') {
        tunerState.a4 = Math.max(435, Math.min(446, tunerState.a4 + Number(target.dataset.step)));
        try { localStorage.setItem('tutti.tuner.a4', String(tunerState.a4)); } catch {}
        updateTunerReadouts();
        return;
      }
      if (target.dataset.action === 'tuner-note-style') {
        tunerState.noteStyle = tunerState.noteStyle === 'letters' ? 'japanese' : 'letters';
        renderTunerTool();
        return;
      }
      if (target.dataset.action === 'tuner-reference') {
        playReferenceTone();
        const button = document.querySelector('[data-action="tuner-reference"]');
        if (button) { button.classList.toggle('active', Boolean(tunerState.referenceOscillator)); button.innerHTML = `♮ <span>${tunerState.referenceOscillator ? '音叉停止' : '音叉'}</span>`; }
        return;
      }
      if (target.dataset.action === 'tuner-mic-toggle') {
        if (tunerState.micActive) { stopTunerMic(); renderTunerTool(); }
        else startTunerMic();
        return;
      }
      if (target.dataset.authAction === 'policy-done') {
        if (target.disabled) return;
        privacyPolicyAccepted = true;
        try { sessionStorage.setItem('tutti.registrationPrivacyAccepted', '1'); } catch {}
        privacyPolicyModalOpen = false;
        closeModal();
        return;
      }
      if (target.dataset.authAction === 'cancel-confirmation') {
        pendingConfirmationEmail = '';
        pendingOtpEmail = '';
        authMode = 'signin';
        authMessage = '';
        renderAuthGate();
        return;
      }
      if (target.dataset.authAction === 'google-auth' || target.dataset.authAction === 'microsoft-auth') {
        if (!privacyPolicyAccepted) {
          if (!privacyPolicyModalOpen) openRegistrationPolicy();
          return;
        }
        if (authRequestInProgress) return;
        authRequestInProgress = true;
        document.querySelectorAll('[data-auth-action="google-auth"], [data-auth-action="microsoft-auth"]').forEach(button => { button.disabled = true; });
        const authError = document.getElementById('authError');
        if (authError) authError.textContent = '';
        try {
          const result = target.dataset.authAction === 'google-auth'
            ? await supabaseClient.auth.signInWithOAuth({
              provider: 'google',
              options: { redirectTo: window.location.origin }
            })
            : await supabaseClient.auth.signInWithOAuth({
              provider: 'azure',
              options: { redirectTo: window.location.origin, scopes: 'email profile openid' }
            });
          const { error } = result;
          if (error) throw error;
        } catch (error) {
          if (authError) authError.textContent = error.message || '外部アカウントでの認証に失敗しました。';
          authRequestInProgress = false;
          document.querySelectorAll('[data-auth-action="google-auth"], [data-auth-action="microsoft-auth"]').forEach(button => { button.disabled = false; });
        }
        return;
      }
      if (target.dataset.authAction === 'email-otp') {
        if (!privacyPolicyAccepted) {
          if (!privacyPolicyModalOpen) openRegistrationPolicy();
          return;
        }
        if (authRequestInProgress) return;
        const emailInput = document.getElementById('authEmail');
        const email = pendingOtpEmail || String(emailInput?.value || '').trim();
        if (!email || (emailInput && !pendingOtpEmail && !emailInput.checkValidity())) {
          emailInput?.reportValidity();
          return;
        }
        if (isDummyEmail(email)) {
          const authError = document.getElementById('authError');
          if (authError) authError.textContent = 'example.com などのダミーアドレスは使用できません。';
          return;
        }
        authRequestInProgress = true;
        document.querySelectorAll('[data-auth-action="email-otp"]').forEach(button => { button.disabled = true; });
        const authError = document.getElementById('authError');
        if (authError) authError.textContent = '';
        try {
          const { error } = await supabaseClient.auth.signInWithOtp({
            email,
            options: { shouldCreateUser: true, emailRedirectTo: window.location.origin }
          });
          if (error) throw error;
          pendingOtpEmail = email;
          authMessage = '';
          renderAuthGate();
        } catch (error) {
          if (authError) authError.textContent = error.message || 'メールの認証コードを送信できませんでした。';
          document.querySelectorAll('[data-auth-action="email-otp"]').forEach(button => { button.disabled = false; });
        } finally {
          authRequestInProgress = false;
        }
        return;
      }
      if (target.dataset.authAction === 'start-demo') { startDemo(); return; }
      if (target.dataset.authAction === 'demo-signup') { exitDemo({ toSignup: true }); return; }
      if (target.dataset.authAction === 'toggle-mode') { authMode=authMode==='signin'?'signup':'signin'; authMessage=''; renderAuthGate(); return; }
      if (target.dataset.authAction === 'sign-out' || target.id === 'signOutButton') {
        if (demoActive) { exitDemo(); return; }
        privacyPolicyAccepted = false;
        try { sessionStorage.removeItem('tutti.registrationPrivacyAccepted'); } catch {}
        supabaseClient.auth.signOut().then(({ error }) => { if(error) showToast('ログアウトに失敗しました'); });
        return;
      }
      if (target.dataset.action === 'switch-group') {
        closeModal();
        if (activePage === 'tuner') stopMetronome();
        activePage = 'home';
        loadWorkspace(currentSession.user, target.dataset.schoolId).catch(handleWorkspaceError);
        return;
      }
      if (target.dataset.action === 'contact-sheet') { openContactSheet(); return; }
      if (target.dataset.action === 'open-admin') {
        if (activePage === 'tuner') stopMetronome();
        activePage = 'admin';
        render();
        return;
      }
      if (target.dataset.action === 'tutorial-restart') { startCoachmark(); return; }
      if (target.dataset.action === 'copy-invite-link') { shareInvitation(); return; }
      if (target.dataset.action === 'edit-own-profile') { openOwnProfileEditor(); return; }
      if (target.dataset.action === 'open-group-switcher') { openGroupSwitcher(); return; }
      if (target.dataset.action === 'start-account-deletion' && !demoActive) { openAccountDeletionStart(); return; }
      if (target.dataset.action === 'compose-notice') { openNoticeChoice(); return; }
      if (target.dataset.action === 'compose-notice-all') { openNoticeComposer('all'); return; }
      if (target.dataset.action === 'compose-notice-private') { openNoticeComposer('private'); return; }
      if (target.dataset.action === 'notice-menu') { toggleNoticeMenu(target); return; }
      if (target.dataset.action === 'notice-delete') { closeNoticeMenus(); deleteNotice(target.dataset.id).catch(showDatabaseError); return; }
      if (target.dataset.action === 'share-line') { closeNoticeMenus(); shareAnnouncementToLine(target.dataset.title || ''); return; }
      if (target.dataset.action === 'enable-push') { enablePush().catch(showDatabaseError); return; }
      if (target.dataset.action === 'disable-push') { disablePush().catch(showDatabaseError); return; }
      if (target.dataset.action === 'open-history') { openHistory().catch(showDatabaseError); return; }
      if (target.dataset.action === 'history-tab') { historyState.tab = ['schedule', 'report'].includes(target.dataset.tab) ? target.dataset.tab : 'notice'; renderHistory(); return; }
      if (target.dataset.action === 'history-edit') {
        const editKind = target.dataset.kind, editId = target.dataset.id;
        (async () => {
          if (editKind === 'schedule') {
            const row = historyState.schedules.find(entry => entry.id === editId);
            if (!row) return;
            const itemsResult = await supabaseClient.from('schedule_items').select('title, start_time, end_time, sort_order').eq('schedule_id', editId).order('sort_order');
            if (itemsResult.error && itemsResult.error.code !== 'PGRST205' && itemsResult.error.code !== '42P01') throw itemsResult.error;
            scheduleDrafts.edit = {
              start: row.starts_time_set === false ? null : toJapanTime(row.starts_at),
              end: row.ends_at ? toJapanTime(row.ends_at) : null,
              items: (itemsResult.data || []).map(entry => ({ title: entry.title, start: (entry.start_time || '').slice(0, 5) || null, end: (entry.end_time || '').slice(0, 5) || null })),
              picker: null
            };
          }
          historyState.editing = { kind: editKind, id: editId };
          renderHistory();
        })().catch(showDatabaseError);
        return;
      }
      if (target.dataset.action === 'history-back') { historyState.editing = null; renderHistory(); return; }
      if (target.dataset.action === 'history-delete') { deleteHistoryItem(target.dataset.kind, target.dataset.id).catch(showDatabaseError); return; }
      if (target.dataset.action === 'ledger-add') { openEquipmentLedgerModal(); return; }
      if (target.dataset.action === 'ledger-edit') {
        const item = data.equipmentLedger.find(entry => entry.id === target.dataset.itemId);
        if (item) openEquipmentLedgerModal(item);
        return;
      }
      if (target.dataset.action === 'ledger-toggle') {
        const item = data.equipmentLedger.find(entry => entry.id === target.dataset.itemId);
        if (!item) return;
        const userInput = equipmentLedgerUserInput(item.id);
        const status = item.usage_status === '使用中' ? '空き（保管中）' : '使用中';
        setEquipmentLedgerStatus(item, status, userInput ? userInput.value : (status === '使用中' ? data.userName : '')).catch(error => { showDatabaseError(error); renderEquipmentLedger(); });
        return;
      }
      if (target.dataset.action === 'ledger-delete') {
        if (!data.isAdmin) return;
        const item = data.equipmentLedger.find(entry => entry.id === target.dataset.itemId);
        if (!item || !window.confirm(`「${item.name}」を台帳から削除しますか？`)) return;
        (async () => {
          checkedData(await supabaseClient.from('equipment_ledger').delete().eq('id', item.id).eq('school_id', data.schoolId).select('id'));
          closeModal();
          await loadWorkspace(currentSession.user);
          showToast('台帳から削除しました');
        })().catch(showDatabaseError);
        return;
      }
      if (target.dataset.action === 'equip-add') { openEquipmentItemModal(); return; }
      if (target.dataset.action === 'equip-edit') { const item = data.equipmentItems.find(entry => entry.id === target.dataset.itemId); if (item) openEquipmentItemModal(item); return; }
      if (target.dataset.action === 'equip-borrow') { const item = data.equipmentItems.find(entry => entry.id === target.dataset.itemId); if (item) openEquipmentBorrow(item); return; }
      if (target.dataset.action === 'equip-return') {
        (async () => {
          const { error } = await supabaseClient.rpc('return_equipment_loan', { p_loan_id: target.dataset.loanId });
          if (error) throw error;
          await loadWorkspace(currentSession.user);
          showToast('返却しました');
        })().catch(showDatabaseError);
        return;
      }
      if (target.dataset.action === 'equip-delete') {
        const item = data.equipmentItems.find(entry => entry.id === target.dataset.itemId);
        if (!item || !window.confirm(`「${item.name}」を削除しますか？貸出の記録もすべて消えます。`)) return;
        (async () => {
          checkedData(await supabaseClient.from('equipment_items').delete().eq('id', item.id).eq('school_id', data.schoolId).select('id'));
          closeModal();
          await loadWorkspace(currentSession.user);
          showToast('備品を削除しました');
        })().catch(showDatabaseError);
        return;
      }
      if (target.dataset.page) {
        const previousPage = activePage;
        if (previousPage === 'admin') flushNewEventDraftSave();
        if (previousPage === 'tuner' && target.dataset.page !== 'tuner') stopMetronome();
        activePage = target.dataset.page;
        if (previousPage === 'tuner' && activePage !== 'tuner') {
          stopTunerMic();
          if (tunerState.referenceOscillator) { try { tunerState.referenceOscillator.stop(); } catch {} tunerState.referenceOscillator = null; }
        }
        render();
        return;
      }
      if (target.dataset.form) { closeModal(); openRequestForm(target.dataset.form, true); return; }
      if (target.dataset.action === 'close-modal') { closeModal(); return; }
      if (target.dataset.kind) { absenceKind=target.dataset.kind; document.querySelectorAll('.kind-option').forEach(item=>item.classList.toggle('selected',item.dataset.kind===absenceKind)); const arrival = document.getElementById('arrivalField'); arrival.hidden=absenceKind==='欠席'; document.getElementById('arrivalLabel').textContent=absenceKind==='早退'?'早退予定時刻':'到着予定時刻'; return; }
      if (target.dataset.reason) { selectedReason=target.dataset.reason; document.querySelectorAll('#reasonOptions .reason-option').forEach(item=>item.classList.toggle('selected',item.dataset.reason===selectedReason)); const arrival = document.getElementById('arrivalField'); if(arrival) arrival.hidden=absenceKind==='欠席'; return; }
      if (target.dataset.clock && clocks[target.dataset.clock]) {
        const clockKey = target.dataset.clock;
        const clock = clocks[clockKey];
        const isPicker = clockKey === 'pickCreate' || clockKey === 'pickEdit';
        if (target.dataset.clockHour !== undefined) { clock.hour = Number(target.dataset.clockHour); clock.step = 'minute'; renderClock(clockKey); }
        else if (target.dataset.clockMinute !== undefined) {
          clock.minute = Number(target.dataset.clockMinute);
          if (isPicker && clock.hour !== null) commitSchedulePicker(clockKey === 'pickCreate' ? 'create' : 'edit');
          else { if (isPicker) clock.step = 'hour'; renderClock(clockKey); }
        }
        else if (target.dataset.clockStep) { clock.step = target.dataset.clockStep; renderClock(clockKey); }
        return;
      }
      if (target.dataset.action === 'sched-pick') { openSchedulePicker(target.dataset.sched, target.dataset.target); return; }
      if (target.dataset.action === 'sched-pick-close') { scheduleDrafts[target.dataset.sched].picker = null; renderScheduleEditor(target.dataset.sched); return; }
      if (target.dataset.action === 'sched-pick-clear') {
        const key = target.dataset.sched, draft = scheduleDrafts[key], slot = draftSlot(draft, draft.picker);
        if (slot) slot.obj[slot.key] = null;
        draft.picker = null;
        renderScheduleEditor(key);
        if (key === 'create') queueNewEventDraftSave();
        return;
      }
      if (target.dataset.action === 'sched-pick-ok') { commitSchedulePicker(target.dataset.sched); return; }
      if (target.dataset.action === 'sched-menu-add') {
        const key = target.dataset.sched;
        syncScheduleDraft(key);
        if (scheduleDrafts[key].items.length >= 30) { showToast('メニューは30件までです'); return; }
        scheduleDrafts[key].items.push({ title: '', start: null, end: null });
        renderScheduleEditor(key);
        if (key === 'create') queueNewEventDraftSave();
        const inputs = document.querySelectorAll(`#schedMenus-${key} .menu-title`);
        if (inputs.length) inputs[inputs.length - 1].focus();
        return;
      }
      if (target.dataset.action === 'sched-menu-remove') {
        const key = target.dataset.sched;
        syncScheduleDraft(key);
        scheduleDrafts[key].items.splice(Number(target.dataset.i), 1);
        scheduleDrafts[key].picker = null;
        renderScheduleEditor(key);
        if (key === 'create') queueNewEventDraftSave();
        return;
      }
      if (target.dataset.action === 'toggle-event') {
        expandedEventId = expandedEventId === target.dataset.id ? null : target.dataset.id;
        renderCalendar();
        return;
      }
      if (target.dataset.month) { if(target.dataset.month==='today') calendarDate=new Date(); else calendarDate.setMonth(calendarDate.getMonth()+Number(target.dataset.month)); renderCalendar(); return; }
      if (target.classList.contains('calendar-day')) { selectedDate=target.dataset.date; renderCalendar(); return; }
      if (target.dataset.action==='lost-delete') { deleteLostReport(target.dataset.id).catch(showDatabaseError); return; }
      if (target.dataset.action==='request-status') { updateReportStatus(target.dataset.id, target.dataset.status).catch(showDatabaseError); return; }
      if (target.dataset.action==='member-role') { updateMemberRole(target.dataset.index).catch(showDatabaseError); return; }
      if (target.dataset.action==='edit-member') { const member=data.members[Number(target.dataset.index)]; if(member) openMemberModal(member); return; }
      if (target.dataset.action==='delete-member') { deleteMember(target.dataset.id).catch(showDatabaseError); return; }
      if (target.dataset.action==='save-theme') { saveTheme().catch(showDatabaseError); return; }
      if (target.dataset.action === 'discard-event-draft') {
        clearNewEventDraft();
        showToast('下書きを破棄しました');
        return;
      }
      
      if (target.dataset.action==='add-song') { openSongModal(); return; }
      if (target.dataset.action==='edit-song') { const song=data.songs.find(item=>item.id===target.dataset.id); if(song) openSongModal(song); return; }
      if (target.dataset.action==='play-song') { playSong(target.dataset.id); return; }
      if (target.dataset.action==='copy-invite-code') {
        if (!navigator.clipboard?.writeText) { showToast('コピーできません。招待コードを選択してコピーしてください。'); return; }
        navigator.clipboard.writeText(data.inviteCode).then(() => showToast('招待コードをコピーしました')).catch(error => showDatabaseError(error));
        return;
      }
    }
    async function showDatabaseError(error) {
      console.error('Supabase operation failed', error);
      let message = error?.message;
      try {
        if (error?.context && typeof error.context.json === 'function') {
          const body = await error.context.json();
          if (body?.error) message = body.error;
        }
      } catch (readError) { console.warn('Could not read the function error body', readError); }
      showToast(message || 'Supabaseへの保存に失敗しました');
    }
    async function updateReportStatus(id, uiStatus) {
      const status = uiStatus === '却下' ? 'rejected' : 'resolved';
      checkedData(await supabaseClient.from('reports').update({ status }).eq('id', id).eq('school_id', data.schoolId));
      await loadWorkspace(currentSession.user);
      showToast(`投稿を「${reportStatusLabel(status)}」にしました`);
    }
    async function deleteLostReport(id) {
      // 写真のパスを先に取得（行を消すと分からなくなるため）
      const found = await supabaseClient.from('reports').select('photo_url')
        .eq('id', id).eq('school_id', data.schoolId).eq('kind', 'lost_found').maybeSingle();
      const photoPath = checkedData(found)?.photo_url || null;
      // 行を削除（RLSで0件になった場合も検知するため select で返す）
      const deleted = checkedData(await supabaseClient.from('reports').delete()
        .eq('id', id).eq('school_id', data.schoolId).eq('kind', 'lost_found').select('id'));
      if (!deleted || deleted.length === 0) throw new Error('削除できませんでした（権限がないか、すでに削除されています）');
      // 写真も削除（失敗しても報告の削除は成功扱い）
      if (photoPath) {
        const removed = await supabaseClient.storage.from('report-photos').remove([photoPath]);
        if (removed.error) console.warn('Could not remove lost-item photo', removed.error);
      }
      await loadWorkspace(currentSession.user);
      showToast('確認して、落とし物の報告を削除しました');
    }
    async function updateMemberRole(index) {
      const member = data.members[Number(index)];
      if (!member) return;
      await manageMember({ action: 'update', targetUserId: member.id, isAdmin: !member.role });
      showToast(`${member.name}の権限を更新しました`);
    }
    async function saveTheme() {
      const theme = { page: document.getElementById('themePage').value, ink: document.getElementById('themeInk').value, font: document.getElementById('themeFont').value };
      const advanceTutorial = coachmark.active && coachmark.stage === 'theme'
        && (theme.page !== data.theme.page || theme.ink !== data.theme.ink);
      if (advanceTutorial) {
        coachmarkThemeSaveInProgress = true;
        document.querySelectorAll('#themePage, #themeInk, [data-action="save-theme"]').forEach(control => { control.disabled = true; });
      }
      const themeValues = { theme_page: theme.page, theme_ink: theme.ink, theme_font: theme.font };
      try {
        const updatedSettings = checkedData(await supabaseClient.from('club_settings').update(themeValues).eq('school_id', data.schoolId).select('school_id'));
        if (!updatedSettings.length) checkedData(await supabaseClient.from('club_settings').insert({ school_id: data.schoolId, ...themeValues }));
        data.theme = theme;
        render();
        showToast('団体のデザインを保存しました');
        if (advanceTutorial) {
          renderCoachmark();
          coachmarkTransitionTimer = setTimeout(() => {
            if (coachmark.active && coachmark.stage === 'theme') setCoachmarkStep(2, 'contact-button');
          }, 1000);
        }
      } finally {
        if (advanceTutorial) {
          coachmarkThemeSaveInProgress = false;
          document.querySelectorAll('#themePage, #themeInk, [data-action="save-theme"]').forEach(control => { control.disabled = false; });
        }
      }
    }
    async function requestEntry(kind, title, reason, date=dayKey(new Date()), arrivalAt=null, photoFile=null) {
      let photoPath = null;
      if (photoFile) {
        const safeName = photoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        photoPath = `${data.schoolId}/${crypto.randomUUID()}-${safeName}`;
        const upload = await supabaseClient.storage.from('report-photos').upload(photoPath, photoFile, { contentType: photoFile.type, upsert: false });
        if (upload.error) throw upload.error;
      }
      checkedData(await supabaseClient.from('reports').insert({ school_id: data.schoolId, kind, report_date: date, title, reason, arrival_at: arrivalAt, photo_url: photoPath }));
      closeModal();
      await loadWorkspace(currentSession.user);
      showToast('連絡を送信しました');
    }
    // ===== 音源プレーヤー：下部バー / シーク / バックグラウンド再生 =====
    function safeHref(url) { return /^https?:\/\//i.test(url || '') ? url : ''; }
    const SILENT_WAV = (() => {
      const sampleRate = 8000, frameCount = sampleRate;
      const bytes = new Uint8Array(44 + frameCount), view = new DataView(bytes.buffer);
      const write = (offset, value) => [...value].forEach((character, index) => view.setUint8(offset + index, character.charCodeAt(0)));
      write(0, 'RIFF'); view.setUint32(4, 36 + frameCount, true); write(8, 'WAVE'); write(12, 'fmt ');
      view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate, true);
      view.setUint16(32, 1, true); view.setUint16(34, 8, true); write(36, 'data');
      view.setUint32(40, frameCount, true);
      for (let index = 0; index < frameCount; index++) {
        bytes[44 + index] = 128 + Math.round(Math.sin(2 * Math.PI * 100 * index / sampleRate));
      }
      return URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    })();
    const playerState = { audio: null, bar: null, songId: null, seeking: false };
    function formatPlayTime(sec) {
      if (!isFinite(sec) || sec < 0) sec = 0;
      return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
    }
    function updatePlayButtons() {
      const audio = playerState.audio;
      document.querySelectorAll('button[data-action="play-song"]').forEach(btn => {
        const playing = Boolean(audio) && !audio.paused && btn.dataset.id === playerState.songId;
        const mark = playing ? '⏸' : '▶';
        if (btn.textContent !== mark) btn.textContent = mark;
        btn.setAttribute('aria-label', playing ? '一時停止' : '音源を再生');
      });
    }
    function ensurePlayer() {
      if (playerState.audio) return playerState;
      const style = document.createElement('style');
      style.textContent = `
        #playerBar { position: fixed; left: 0; right: 0; bottom: calc(74px + env(safe-area-inset-bottom)); z-index: 45; padding: 10px 18px; background: #fff; border-top: 1px solid var(--line); box-shadow: 0 -6px 20px rgba(25,51,47,.10); display: grid; gap: 6px; }
        #playerBar[hidden] { display: none; }
        #playerBar .pb-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        #playerBar .pb-title { font-size: 12px; font-weight: 700; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        #playerBar .pb-row { display: flex; align-items: center; gap: 10px; }
        #playerBar button { min-width: 38px; height: 38px; border: 1px solid var(--line); border-radius: 50%; background: #fff; color: var(--green); font-size: 14px; cursor: pointer; }
        #playerBar .pb-close { min-width: 30px; height: 30px; font-size: 16px; color: var(--muted); }
        #playerBar .pb-time { font-size: 10px; color: var(--muted); min-width: 34px; text-align: center; font-variant-numeric: tabular-nums; }
        #playerBar .pb-seek { flex: 1; min-width: 0; height: 28px; accent-color: var(--green); cursor: pointer; }
        body.has-player #content { padding-bottom: 190px; }`;
      document.head.appendChild(style);

      const audio = document.createElement('audio');
      audio.id = 'audioPlayer'; audio.preload = 'none'; audio.setAttribute('playsinline', ''); audio.hidden = true;
      document.body.appendChild(audio);

      const bar = document.createElement('div');
      bar.id = 'playerBar'; bar.hidden = true;
      bar.innerHTML = `
        <div class="pb-top"><div class="pb-title"></div><button type="button" class="pb-close" data-action="player-close" aria-label="プレーヤーを閉じる">×</button></div>
        <div class="pb-row">
          <button type="button" class="pb-toggle" data-action="player-toggle" aria-label="再生／一時停止">▶</button>
          <span class="pb-time pb-cur">0:00</span>
          <input class="pb-seek" type="range" min="0" max="1000" step="1" value="0" aria-label="再生位置">
          <span class="pb-time pb-dur">0:00</span>
        </div>`;
      document.body.appendChild(bar);
      playerState.audio = audio; playerState.bar = bar;

      const seek = bar.querySelector('.pb-seek'), cur = bar.querySelector('.pb-cur'), dur = bar.querySelector('.pb-dur'), toggle = bar.querySelector('.pb-toggle');
      const hasDuration = () => isFinite(audio.duration) && audio.duration > 0;
      const syncPosition = () => {
        if (!hasDuration() || !navigator.mediaSession?.setPositionState) return;
        try { navigator.mediaSession.setPositionState({ duration: audio.duration, playbackRate: audio.playbackRate || 1, position: Math.min(audio.currentTime, audio.duration) }); } catch (e) {}
      };
      const syncState = () => {
        toggle.textContent = audio.paused ? '▶' : '⏸';
        if ('mediaSession' in navigator) navigator.mediaSession.playbackState = audio.paused ? 'paused' : 'playing';
        updatePlayButtons();
      };

      seek.addEventListener('input', () => { playerState.seeking = true; if (hasDuration()) cur.textContent = formatPlayTime(audio.duration * seek.value / 1000); });
      seek.addEventListener('change', () => { if (hasDuration()) { audio.currentTime = audio.duration * seek.value / 1000; syncPosition(); } playerState.seeking = false; });
      audio.addEventListener('timeupdate', () => {
        if (playerState.seeking) return;
        cur.textContent = formatPlayTime(audio.currentTime);
        seek.value = hasDuration() ? Math.round(audio.currentTime / audio.duration * 1000) : 0;
      });
      audio.addEventListener('loadedmetadata', () => { dur.textContent = formatPlayTime(audio.duration); syncPosition(); });
      audio.addEventListener('durationchange', () => { dur.textContent = formatPlayTime(audio.duration); });
      audio.addEventListener('seeked', syncPosition);
      audio.addEventListener('play', syncState);
      audio.addEventListener('pause', syncState);
      audio.addEventListener('ended', syncState);
      audio.addEventListener('error', () => {
        if (!audio.getAttribute('src') || audio.src.startsWith('data:')) return;
        showToast('音源を読み込めませんでした');
      });

      if ('mediaSession' in navigator) {
        const handle = (action, fn) => { try { navigator.mediaSession.setActionHandler(action, fn); } catch (e) {} };
        handle('play', () => audio.play());
        handle('pause', () => audio.pause());
        handle('seekto', d => { audio.currentTime = d.seekTime; syncPosition(); });
        handle('seekbackward', d => { audio.currentTime = Math.max(0, audio.currentTime - (d.seekOffset || 10)); });
        handle('seekforward', d => { audio.currentTime = Math.min(hasDuration() ? audio.duration : Infinity, audio.currentTime + (d.seekOffset || 10)); });
        handle('stop', () => closePlayer());
      }

      document.addEventListener('click', event => {
        const btn = event.target.closest('#playerBar [data-action]');
        if (!btn) return;
        if (btn.dataset.action === 'player-toggle') { audio.paused ? audio.play().catch(() => {}) : audio.pause(); }
        if (btn.dataset.action === 'player-close') closePlayer();
      });
      new MutationObserver(updatePlayButtons).observe(content, { childList: true, subtree: true });
      return playerState;
    }
    function closePlayer() {
      const p = playerState; if (!p.audio) return;
      p.audio.pause(); p.audio.removeAttribute('src'); p.audio.load();
      p.songId = null; p.bar.hidden = true; document.body.classList.remove('has-player');
      if ('mediaSession' in navigator) { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = 'none'; }
      updatePlayButtons();
    }
    async function playSong(id) {
      const song = data.songs.find(item => item.id === id); if (!song?.audioKey) return;
      const p = ensurePlayer(), audio = p.audio;
      if (p.songId === id && audio.getAttribute('src')) {
        if (audio.paused) { stopMetronome(); audio.play().catch(() => {}); }
        else audio.pause();
        return;
      }
      stopMetronome();
      // タップ直後に一度再生を開始して、iOSでも後からの再生が許可されるようにする
      try { audio.src = SILENT_WAV; audio.play().catch(() => {}); } catch (e) {}
      p.songId = id;
      p.bar.querySelector('.pb-title').textContent = song.title;
      p.bar.querySelector('.pb-cur').textContent = '0:00'; p.bar.querySelector('.pb-dur').textContent = '0:00'; p.bar.querySelector('.pb-seek').value = 0;
      p.bar.hidden = false; document.body.classList.add('has-player');
      const { data: signed, error } = await supabaseClient.storage.from('song-audio').createSignedUrl(song.audioKey, 10800);
      if (p.songId !== id) return;   // 取得中に別の曲へ切り替えた場合
      if (error || !signed?.signedUrl) { closePlayer(); showDatabaseError(error || new Error('音源のURLを取得できませんでした')); return; }
      audio.src = signed.signedUrl;
      try { await audio.play(); } catch (e) { console.warn('play failed', e); showToast('再生できませんでした。もう一度タップしてください'); }
      if ('mediaSession' in navigator && window.MediaMetadata) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: song.title, artist: song.byline || '', album: data.clubName || data.schoolName || 'tutti' });
      }
      showToast(`再生中：${song.title}`);
    }
    document.addEventListener('click', handleClick);
    modalBackdrop.addEventListener('click', event => {
      if (event.target !== modalBackdrop || privacyPolicyModalOpen) return;
      if (coachmark.active && coachmark.stage === 'contact-menu') setCoachmarkStep(3, 'complete');
      else closeModal();
    });
    document.addEventListener('keydown', event => { if(event.key==='Escape' && !privacyPolicyModalOpen) closeModal(); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flushNewEventDraftSave();
      if (document.visibilityState !== 'visible' || !tunerState.scheduler || !tunerState.audioContext) return;
      const context = tunerState.audioContext;
      if (context.state === 'suspended') context.resume().catch(() => {});
      tunerState.backgroundAudio?.play().catch(() => {});
      if (tunerState.nextTickTime < context.currentTime - 0.05) {
        const interval = 60 / tunerState.bpm / tunerState.subdivision;
        tunerState.tickCount += Math.max(0, Math.floor((context.currentTime - tunerState.nextTickTime) / interval));
        tunerState.nextTickTime = context.currentTime + 0.025;
        tunerState.beatEvents = [];
      }
      ensureToolAnimation();
    });
    window.addEventListener('pagehide', () => {
      flushNewEventDraftSave();
    });
    let metroHoldTimer = null, metroHoldInterval = null, metroHoldHandled = false;
    document.addEventListener('pointerdown', event => {
      const button = event.target.closest?.('[data-metro-step]');
      if (!button) return;
      metroHoldTimer = setTimeout(() => {
        metroHoldHandled = true;
        setMetroBpm(tunerState.bpm + Number(button.dataset.metroStep));
        metroHoldInterval = setInterval(() => setMetroBpm(tunerState.bpm + Number(button.dataset.metroStep)), 105);
      }, 360);
    });
    const endMetroHold = () => { clearTimeout(metroHoldTimer); clearInterval(metroHoldInterval); metroHoldTimer = null; metroHoldInterval = null; };
    document.addEventListener('pointerup', endMetroHold);
    document.addEventListener('pointercancel', () => { endMetroHold(); metroHoldHandled = false; });
    document.addEventListener('input', event => {
      if (event.target.id === 'metroRange') setMetroBpm(event.target.value);
      if (event.target.closest?.('#eventForm')) queueNewEventDraftSave();
    });
    document.addEventListener('change', event => {
      if (event.target.matches?.('[data-ledger-status]')) {
        const item = data.equipmentLedger.find(entry => entry.id === event.target.dataset.ledgerStatus);
        if (!item) return;
        const userInput = equipmentLedgerUserInput(item.id);
        setEquipmentLedgerStatus(item, event.target.value, userInput ? userInput.value : (event.target.value === '使用中' ? data.userName : '')).catch(error => { showDatabaseError(error); renderEquipmentLedger(); });
        return;
      }
      if (event.target.matches?.('[data-part-select]')) {
        const field = document.querySelector(`[data-part-other-field="${event.target.id}"]`);
        const input = field?.querySelector('[data-part-other]');
        const isOther = event.target.value === '__other__';
        if (field) field.hidden = !isOther;
        if (input) input.required = isOther;
      }
      if (event.target.closest?.('#eventForm')) queueNewEventDraftSave();
      if (event.target.dataset.action === 'metro-flash') { tunerState.flash = event.target.checked; return; }
      if (event.target.dataset.action === 'metro-vibrate') { tunerState.vibrate = event.target.checked; return; }
      if (event.target.matches?.('[data-tuner-transposition]')) { tunerState.transposition = event.target.value; updateTunerReadouts(); return; }
      if (event.target.matches?.('[data-tuner-reference-note]')) {
        tunerState.referenceNote = event.target.value;
        if (tunerState.referenceOscillator) {
          const oscillator = tunerState.referenceOscillator;
          tunerState.referenceOscillator = null;
          oscillator.onended = null;
          try { oscillator.stop(); } catch {}
          playReferenceTone();
          document.querySelector('[data-action="tuner-reference"]')?.classList.add('active');
        }
        return;
      }
      if (event.target.name === 'onboardingMode') {
        const joining = event.target.value === 'join';
        const createFields = document.getElementById('onboardingCreateFields');
        const clubFields = document.getElementById('onboardingClubFields');
        const joinFields = document.getElementById('onboardingJoinFields');
        const memberFields = document.getElementById('onboardingMemberFields');
        [createFields, clubFields].filter(Boolean).forEach(fields => {
          fields.hidden = joining;
          fields.querySelectorAll('input').forEach(input => { input.disabled = joining; input.required = !joining; });
        });
        if (memberFields) {
          memberFields.hidden = !joining;
          memberFields.querySelectorAll('input, select').forEach(input => {
            input.disabled = !joining;
            input.required = joining && ['onboardingName', 'onboardingGrade'].includes(input.id);
          });
        }
        if (joinFields) {
          joinFields.hidden = !joining;
          joinFields.querySelectorAll('input').forEach(input => { input.disabled = !joining; input.required = joining; });
        }
        return;
      }
      if (event.target.name === 'registrationMode') { signupType = event.target.value; renderAuthGate(); return; }
      if(event.target.id==='lostPhoto' && event.target.files[0]) { const reader=new FileReader();reader.onload=()=>{const preview=document.getElementById('lostPreview');preview.src=reader.result;preview.style.display='block';};reader.readAsDataURL(event.target.files[0]); }
    });
    document.addEventListener('submit', async event => {
      event.preventDefault(); const form=event.target;
      if (form.id === 'ledgerFilterForm') {
        const values = new FormData(form);
        equipmentLedgerFilters = {
          search: String(values.get('search') || '').trim(),
          category: String(values.get('category') || ''),
          status: String(values.get('status') || '')
        };
        renderEquipmentLedger();
        return;
      }
      if (form.id === 'equipmentLedgerForm') {
        if (!data.isAdmin) return;
        try {
          const name = document.getElementById('ledgerName').value.trim();
          if (!name) throw new Error('楽器・備品名を入力してください。');
          const usageStatus = document.getElementById('ledgerUsageStatus').value;
          const currentUserName = document.getElementById('ledgerCurrentUser').value.trim();
          const payload = {
            name,
            category: document.getElementById('ledgerCategory').value,
            management_code: document.getElementById('ledgerCode').value.trim() || null,
            condition: document.getElementById('ledgerCondition').value,
            usage_status: usageStatus,
            current_user_name: usageStatus === '空き（保管中）' ? null : currentUserName || null,
            shareable_to_gatti: document.getElementById('ledgerShareable').checked,
            notes: document.getElementById('ledgerNotes').value.trim() || null
          };
          const id = form.dataset.id;
          if (id) checkedData(await supabaseClient.from('equipment_ledger').update(payload).eq('id', id).eq('school_id', data.schoolId).select('id'));
          else {
            const inserted = checkedData(await supabaseClient.from('equipment_ledger').insert({ school_id: data.schoolId, ...payload }).select('id'));
            if (!inserted.length) throw new Error('台帳を保存できませんでした。');
          }
          closeModal();
          await loadWorkspace(currentSession.user);
          showToast(id ? '台帳を更新しました' : '台帳に追加しました');
        } catch (error) { showDatabaseError(error); }
        return;
      }
      if (form.id === 'otpForm') {
        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        try {
          const token = String(new FormData(form).get('token') || '').trim();
          if (!/^\d{6}$/.test(token)) throw new Error('メールに記載された6桁の認証コードを入力してください。');
          const { data: result, error } = await supabaseClient.auth.verifyOtp({
            email: pendingOtpEmail,
            token,
            type: 'email'
          });
          if (error) throw error;
          if (!result.session) throw new Error('認証セッションを取得できませんでした。もう一度お試しください。');
          pendingOtpEmail = '';
          await applySession(result.session);
        } catch (error) {
          const authError = document.getElementById('authError');
          if (authError) authError.textContent = error.message || 'メール認証に失敗しました。';
          submitButton.disabled = false;
        }
        return;
      }
      if (form.id === 'completeOnboardingForm') {
        const submitButton = form.querySelector('button[type="submit"]');
        const values = new FormData(form);
        const fullName = String(values.get('fullName') || '').trim();
        const gradeValue = values.get('grade');
        const grade = gradeValue ? Number(gradeValue) : null;
        const part = readPartControl('onboardingPart');
        const registrationMode = onboardingProfile ? 'complete' : String(values.get('onboardingMode') || '');
        const needsMemberDetails = registrationMode === 'join' || (registrationMode === 'complete' && !onboardingProfile.is_admin);
        submitButton.disabled = true;
        try {
          if (needsMemberDetails && !fullName) throw new Error('ニックネーム・氏名を入力してください。');
          if (needsMemberDetails && (!Number.isInteger(grade) || grade < 1 || grade > 3)) throw new Error('学年を選択してください。');
          const { error } = await supabaseClient.rpc('complete_profile_onboarding', {
            p_registration_mode: registrationMode,
            p_full_name: fullName || null,
            p_grade: Number.isInteger(grade) ? grade : null,
            p_part: part || null,
            p_school_name: String(values.get('schoolName') || '').trim() || null,
            p_club_name: String(values.get('clubName') || '').trim() || null,
            p_invite_code: String(values.get('inviteCode') || '').trim().toUpperCase() || null
          });
          if (error) throw error;
          const createdOrganization = registrationMode === 'create';
          onboardingRequired = false;
          onboardingProfile = null;
          activePage = 'home';
          await applySession(currentSession);
          if (createdOrganization) {
            sendOrganizationWelcome(currentSession.user.id).catch(error => {
              welcomeEmailAttempts.delete(currentSession.user.id);
              console.error('Organization welcome email failed', error);
              showToast('団体は登録されましたが、案内メールを送信できませんでした。');
            });
          }
          showToast('プロフィールを保存しました');
        } catch (error) {
          const authError = document.getElementById('authError');
          if (authError) authError.textContent = error.message || '初期設定を保存できませんでした。';
          submitButton.disabled = false;
        }
        return;
      }
      if (form.id === 'ownProfileForm') {
        try {
          const fullName = document.getElementById('ownProfileName').value.trim();
          const part = combinePartControls('ownProfilePartPrimary', 'ownProfilePartSecondary');
          const gradeValue = document.getElementById('ownProfileGrade').value;
          if (!fullName) throw new Error('氏名を入力してください。');
          const { data: result, error } = await supabaseClient.functions.invoke('manage-member', {
            body: {
              action: 'update-self',
              schoolId: data.schoolId,
              fullName,
              part,
              grade: gradeValue === '' ? null : Number(gradeValue)
            }
          });
          if (error) throw error;
          if (result?.error) throw new Error(result.error);
          closeModal();
          await loadWorkspace(currentSession.user);
          showToast('プロフィールを更新しました');
        } catch (error) { showDatabaseError(error); }
        return;
      }
      if (form.id === 'accountDeleteStartForm') {
        openAccountDeletionFeedback();
        return;
      }
      if (form.id === 'accountDeleteForm') {
        const submitButton = form.querySelector('button[type="submit"]');
        const values = new FormData(form);
        const reason = String(values.get('deletionReason') || '');
        const details = document.getElementById('deletionDetails').value.trim();
        const confirmName = document.getElementById('deletionConfirmName').value;
        const deletingOrganization = data.isOwner;
        const expectedName = deletingOrganization ? `${data.schoolName} ${data.clubName}` : data.userName;
        if (!accountDeletionReasons.some(([value]) => value === reason)) {
          showToast('削除理由を選択してください。');
          return;
        }
        if (confirmName !== expectedName) {
          showToast(deletingOrganization ? '団体名が一致しません。入力内容をご確認ください。' : '氏名が一致しません。入力内容をご確認ください。');
          return;
        }
        const finalConfirmation = deletingOrganization
          ? `「${expectedName}」と団体の全データを削除します。団体だけに所属する部員のアカウントも対象です。この操作は取り消せません。実行しますか？`
          : 'このアカウントを完全に削除します。この操作は取り消せません。よろしいですか？';
        if (!window.confirm(finalConfirmation)) return;
        submitButton.disabled = true;
        try {
          const { data: result, error } = await supabaseClient.functions.invoke('manage-member', {
            body: {
              action: deletingOrganization ? 'delete-organization' : 'delete-own-account',
              targetUserId: currentSession.user.id,
              schoolId: data.schoolId,
              reason,
              details,
              confirmName
            }
          });
          if (error) throw error;
          if (result?.error) throw new Error(result.error);
          if (deletingOrganization && !result?.ownerAccountDeleted && !result?.ownerAccountCleanupFailed) {
            closeModal();
            await loadWorkspace(currentSession.user);
            showToast(result?.cleanupFailures
              ? `団体を削除しました。一部の部員アカウントを削除できませんでした（${result.cleanupFailures}名）。`
              : '団体と所属データを削除しました。');
            return;
          }
          const { error: signOutError } = await realSupabaseClient.auth.signOut({ scope: 'local' });
          if (signOutError) console.error('Could not clear the deleted account session.', signOutError);
          currentSession = null;
          currentProfile = null;
          data = emptyWorkspace();
          activePage = 'home';
          authMessage = '';
          authMode = 'signin';
          closeModal();
          render();
          if (deletingOrganization && result?.ownerAccountCleanupFailed) {
            showToast('団体データは削除されましたが、アカウントの削除は完了しませんでした。サポートへお問い合わせください。');
          } else if (deletingOrganization && result?.cleanupFailures) {
            showToast(`団体は削除されました。一部の部員アカウントを削除できませんでした（${result.cleanupFailures}名）。`);
          } else {
            showToast(deletingOrganization ? '団体とアカウントを削除しました。' : 'アカウントを削除しました。ご利用ありがとうございました。');
          }
        } catch (error) {
          submitButton.disabled = false;
          showDatabaseError(error);
        }
        return;
      }
      if (form.id === 'historyEditForm') {
        try { await saveHistoryEdit(form); } catch (error) { showDatabaseError(error); }
        return;
      }
      if (form.id === 'equipItemForm') {
        try {
          const name = document.getElementById('equipName').value.trim();
          const total = Number.parseInt(document.getElementById('equipTotal').value, 10);
          if (!name || !Number.isInteger(total) || total < 1) throw new Error('備品名と、1以上の個数を入力してください。');
          const id = form.dataset.id;
          if (id) checkedData(await supabaseClient.from('equipment_items').update({ name, total_count: total }).eq('id', id).eq('school_id', data.schoolId).select('id'));
          else {
            const inserted = checkedData(await supabaseClient.from('equipment_items').insert({ school_id: data.schoolId, name, total_count: total }).select('id'));
            if (!inserted.length) throw new Error('備品を保存できませんでした。');
          }
          closeModal();
          await loadWorkspace(currentSession.user);
          showToast(id ? '備品を更新しました' : '備品を追加しました');
        } catch (error) {
          if (error?.code === '23505') showToast('同じ名前の備品がすでにあります。');
          else showDatabaseError(error);
        }
        return;
      }
      if (form.id === 'equipBorrowForm') {
        try {
          const quantity = Number.parseInt(document.getElementById('equipQty').value, 10);
          const part = readPartControl('equipPart');
          if (!Number.isInteger(quantity) || quantity < 1) throw new Error('個数を入力してください。');
          if (!part) throw new Error('パートを入力してください。');
          const { error } = await supabaseClient.rpc('borrow_equipment_item', { p_item_id: form.dataset.id, p_quantity: quantity, p_part: part });
          if (error) throw error;
          closeModal();
          await loadWorkspace(currentSession.user);
          showToast(`${form.dataset.name}を${quantity}個借りました`);
        } catch (error) { showDatabaseError(error); }
        return;
      }
      if (form.id === 'authForm') {
        if (authMode === 'signup' && !privacyPolicyAccepted) {
          if (!privacyPolicyModalOpen) openRegistrationPolicy();
          return;
        }
        const values = new FormData(form);
        const email = String(values.get('email') || '').trim();
        const password = String(values.get('password') || '');
        const authError = document.getElementById('authError');
        if (authError) authError.textContent = '';
        try {
          if (isDummyEmail(email)) throw new Error('example.com などのダミーアドレスは使用できません。');
          if (authMode === 'signup') {
            const registrationMode = String(values.get('registrationMode') || '');
            const metadata = { registration_mode: registrationMode };
            if (registrationMode === 'create') {
              metadata.school_name = String(values.get('schoolName') || '').trim();
              metadata.club_name = String(values.get('clubName') || '').trim();
              metadata.full_name = `${metadata.school_name} ${metadata.club_name} 管理者`;
            } else if (registrationMode === 'join') {
              metadata.full_name = String(values.get('fullName') || '').trim();
              if (!metadata.full_name) throw new Error('氏名を入力してください。');
              const partPrimary = readPartControl('authPartPrimary');
              const partSecondary = readPartControl('authPartSecondary');
              metadata.grade = String(values.get('grade') || '');
              metadata.part = [partPrimary, partSecondary].filter(Boolean).join(' / ');
              metadata.invite_code = String(values.get('inviteCode') || '').trim().toUpperCase();
            } else {
              throw new Error('登録方法を選択してください。');
            }
            const { data: signUpData, error } = await supabaseClient.auth.signUp({
              email,
              password,
              options: { data: metadata, emailRedirectTo: window.location.origin }
            });
            if (error) throw error;
            if (signUpData.session) {
              const { error: signOutError } = await supabaseClient.auth.signOut({ scope: 'local' });
              if (signOutError) throw signOutError;
            }
            pendingConfirmationEmail = email;
            authMessage = '';
            renderAuthGate();
          } else {
            const { data: signInData, error } = await supabaseClient.auth.signInWithPassword({ email, password });
            if (error) throw error;
            await applySession(signInData.session);
          }
        } catch (error) {
          if (authError) authError.textContent = error.message || '認証に失敗しました。入力内容をご確認ください。';
        }
        return;
      }
      try {
        if(form.id==='joinGroupForm') {
          const inviteCode=document.getElementById('joinGroupInviteCode').value.trim().toUpperCase();
          const { data: result, error } = await supabaseClient.functions.invoke('join-group', { body: { inviteCode } });
          if (error) throw error;
          if (!result?.school?.id) throw new Error(result?.error || '団体に参加できませんでした。');
          closeModal(); activePage='home';
          await loadWorkspace(currentSession.user, result.school.id);
          showToast(`${result.school.club_name}に参加しました`);
          return;
        }
        if(form.id==='memberForm') {
          const gradeValue=document.getElementById('memberGrade').value;
          await manageMember({action:'update',targetUserId:form.dataset.id,fullName:document.getElementById('memberName').value.trim(),part:combinePartControls('memberPartPrimary','memberPartSecondary'),grade:gradeValue===''?null:Number(gradeValue)});
          closeModal(); showToast('部員情報を更新しました'); return;
        }
        if(form.id==='absenceForm') {
          const date=new FormData(form).get('date');
          const note=document.getElementById('absenceNote').value.trim();
          if(absenceKind!=='欠席' && (clocks.arrival.hour===null || clocks.arrival.minute===null)) { showToast(`${absenceKind==='早退'?'早退予定':'到着予定'}の時刻（時と分）を選んでください`); return; }
          const arrivalAt=absenceKind!=='欠席'?`${clockValue('arrival')}:00`:null;
          const kind=absenceKind==='早退'?'early_leave':'absence';
          const title=absenceKind==='遅刻'?'練習に遅刻します':absenceKind==='早退'?'練習を早退します':'練習を欠席します';
          const reason=`${selectedReason}${note?` · ${note}`:''}`;
          await requestEntry(kind,title,reason,date,arrivalAt);
          return;
        }
        if(form.id==='purchaseForm') {
          const title=document.getElementById('purchaseTitle').value.trim();
          const reason=`${document.getElementById('purchaseCategory').value} · ${document.getElementById('purchaseUrgency').value} · ${document.getElementById('purchaseBody').value.trim()}`;
          await requestEntry('purchase_repair',title,reason);
          return;
        }
        if(form.id==='lostForm') {
          const title=document.getElementById('lostTitle').value.trim();
          const reason=document.getElementById('lostPlace').value.trim();
          await requestEntry('lost_found',title,reason,dayKey(new Date()),null,document.getElementById('lostPhoto').files[0]||null);
          return;
        }
        if(form.id==='songForm') {
          const file=null; /* audio-upload-disabled */
          const existingId=form.dataset.id;
          const songRow={title:document.getElementById('songTitle').value.trim(),sort_reading:document.getElementById('songSort').value.trim()||document.getElementById('songTitle').value.trim(),composer:document.getElementById('songByline').value.trim(),arranger:null,drive_url:document.getElementById('songDrive').value.trim()||null,youtube_url:document.getElementById('songYoutube').value.trim()||null};
          let songId=existingId;
          if(existingId) checkedData(await supabaseClient.from('songs').update(songRow).eq('id',existingId).eq('school_id',data.schoolId));
          else songId=checkedData(await supabaseClient.from('songs').insert({...songRow,school_id:data.schoolId}).select('id').single()).id;
          if(file) {
            const path=`${data.schoolId}/${songId}.audio`;
            const upload=await supabaseClient.storage.from('song-audio').upload(path,file,{contentType:file.type,upsert:true});
            if(upload.error) throw upload.error;
            checkedData(await supabaseClient.from('songs').update({audio_file_path:path}).eq('id',songId).eq('school_id',data.schoolId));
          }
          closeModal(); await loadWorkspace(currentSession.user); showToast('ライブラリを更新しました'); return;
        }
        if(form.id==='eventForm') {
          queueNewEventDraftSave();
          flushNewEventDraftSave();
          const payload = buildSchedulePayload('create', { id: null, title: document.getElementById('eventTitle').value.trim(), place: document.getElementById('eventPlace').value.trim(), detail: document.getElementById('eventDetail').value.trim(), date: document.getElementById('eventDate').value });
          const { error: saveError } = await supabaseClient.rpc('save_schedule', payload);
          if (saveError) throw saveError;
          clearNewEventDraft();
          await loadWorkspace(currentSession.user); showToast('練習予定を追加しました'); return;
        }
        if(form.id==='noticeForm') {
          if (form.dataset.submitting === 'true') return;
          form.dataset.submitting = 'true';
          const submitButton = form.querySelector('button[type="submit"]');
          const originalButtonText = submitButton.textContent;
          submitButton.disabled = true;
          submitButton.setAttribute('aria-busy', 'true');
          submitButton.textContent = '送信中…';
          let stage = 'send';
          let attachmentFile = null;
          let resolvedContentType = '';
          try {
            const fileInput = document.getElementById('noticeFile');
            const file = fileInput ? fileInput.files[0] : null;
            attachmentFile = file;
            if (file && (/^audio\//i.test(file.type) || /\.(mp3|m4a|wav|ogg|aac|flac|opus|wma|aiff?)$/i.test(file.name))) {
              showToast('サーバー強化中のため現在準備中です（リンク共有をご利用ください）');
              return;
            }
            let bodyText = document.getElementById('noticeBody').value.trim();
            const titleText = document.getElementById('noticeTitle').value.trim();

            if (file) {
              stage = 'upload';
              if (file.size > 50 * 1024 * 1024) {
                showToast('添付ファイルは50MB以下にしてください。');
                return;
              }
              const fileExt = file.name.match(/\.([a-z0-9]{1,10})$/i)?.[1]?.toLowerCase() || '';
              const fileName = `${crypto.randomUUID()}${fileExt ? `.${fileExt}` : ''}`;
              const path = `${data.schoolId}/${fileName}`;
              const contentTypeByExtension = {
                pdf: 'application/pdf',
                jpg: 'image/jpeg',
                jpeg: 'image/jpeg',
                png: 'image/png',
                gif: 'image/gif',
                webp: 'image/webp',
                avif: 'image/avif',
                heic: 'image/heic',
                heif: 'image/heif',
                bmp: 'image/bmp',
                tif: 'image/tiff',
                tiff: 'image/tiff'
              };
              const contentType = contentTypeByExtension[fileExt] || file.type || 'application/octet-stream';
              resolvedContentType = contentType;
              const allowedContentTypes = new Set([
                'application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp',
                'image/avif', 'image/heic', 'image/heif', 'image/bmp', 'image/tiff'
              ]);
              if (!allowedContentTypes.has(contentType)) {
                showToast('PDFまたは対応している画像ファイルを添付してください。');
                return;
              }
              let uploadBody;
              try {
                if (typeof file.arrayBuffer !== 'function') throw new Error('File.arrayBuffer is unavailable');
                const buffer = await file.arrayBuffer();
                uploadBody = new Blob([buffer], { type: contentType });
              } catch (error) {
                console.error('Announcement attachment could not be read', {
                  fileName: file.name,
                  fileType: file.type,
                  resolvedContentType,
                  fileSize: file.size,
                  error
                });
                showToast('ファイルを読み込めませんでした。一度スマホ本体に保存してから選択してください。');
                return;
              }
              const storage = supabaseClient.storage.from('announcement-files');
              const upload = await storage.upload(path, uploadBody, {
                contentType: resolvedContentType,
                upsert: false
              });
              if (upload.error) throw upload.error;

              const { data: signedUrlData, error: signedUrlError } = await storage.createSignedUrl(path, 60 * 60 * 24 * 7, { download: file.name });
              if (signedUrlError) throw signedUrlError;
              bodyText += `\n\n📎 添付ファイル（${file.name}）:\n${signedUrlData.signedUrl}`;
              stage = 'send';
            }

            const isPrivateNotice = form.dataset.mode === 'private';
            const recipientIds = isPrivateNotice ? [...document.querySelectorAll('input[name="noticeRecipient"]:checked')].map(box => box.value) : [];
            if (isPrivateNotice && !recipientIds.length) { showToast('送り先を1人以上選んでください'); return; }
            const row = { school_id: data.schoolId, author_id: currentProfile.id, title: titleText, body: bodyText };
            if (isPrivateNotice) row.recipient_ids = recipientIds;
            const posted = checkedData(await supabaseClient.from('announcements').insert(row).select('id').single());

            stage = 'send';
            await loadWorkspace(currentSession.user);
            if (isPrivateNotice) {
              showToast(`${recipientIds.length}人に送信しました`);
              openModal('送信が完了しました', `<div class="share-done"><p>「${escapeHtml(titleText)}」を選んだ${recipientIds.length}人に送りました。<br>相手のホーム画面の連絡カードに表示されます。</p><button type="button" class="secondary-button" data-action="close-modal">閉じる</button></div>`);
              return;
            }
            showToast('全体連絡を投稿しました');
            openModal('投稿が完了しました', `<div class="share-done"><p>「${escapeHtml(titleText)}」を投稿しました。<br>LINEグループにも知らせると、見逃しが減ります。</p>${lineShareButton(titleText, false)}<button type="button" class="secondary-button" data-action="close-modal">閉じる</button></div>`);
            sendAnnouncementPush(posted.id)
              .then(result => { if (result && typeof result.delivered === 'number') showToast(`全体連絡を投稿し、${result.delivered}台に通知しました`); })
              .catch(error => { console.error('Announcement push failed', error); showToast('投稿しました（通知は送信できませんでした）'); });
            return;
          } catch (error) {
            showAnnouncementSubmissionError(error, stage, attachmentFile ? {
              fileName: attachmentFile.name,
              fileType: attachmentFile.type,
              resolvedContentType,
              fileSize: attachmentFile.size
            } : null);
          } finally {
            form.dataset.submitting = 'false';
            submitButton.disabled = false;
            submitButton.removeAttribute('aria-busy');
            submitButton.textContent = originalButtonText;
          }
        }

      } catch (error) { showDatabaseError(error); }
    });
    const originalOpenSongModal = openSongModal;
    openSongModal = function(song = null) { originalOpenSongModal(song); const form=document.getElementById('songForm'); if(song){form.dataset.id=song.id;form.dataset.audioKey=song.audioKey||'';} };

    /* ===== ホーム画面に追加バナー ===== */
    const A2HS_KEY = 'tutti_a2hs_dismissed_at';
    const A2HS_HIDE_MS = 24 * 60 * 60 * 1000;
    const isIosA2hs = () => isIosDevice();
    const isAndroidOrMobile = () => /Android|Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    function a2hsDismissedRecently() {
      try {
        const at = Number(localStorage.getItem(A2HS_KEY));
        return Number.isFinite(at) && at > 0 && Date.now() - at < A2HS_HIDE_MS;
      } catch (error) { return false; }
    }
    function updateA2hsBanner() {
      const banner = document.getElementById('a2hsBanner');
      if (!banner) return;
      const ios = isIosA2hs();
      const mobile = ios || isAndroidOrMobile();
      const show = mobile && !isStandaloneApp() && !a2hsDismissedRecently() && !demoActive && !!currentSession?.user;
      banner.hidden = !show;
      document.body.classList.toggle('has-a2hs', show);
      if (!show) return;
      document.getElementById('a2hsText').textContent = ios
        ? '🔔 連絡の通知を受け取るには、画面下の『共有ボタン（□に↑）』→『ホーム画面に追加』を押してアプリ化してね！'
        : '🔔 連絡の通知を受け取るには、ブラウザのメニュー（⋮）から『ホーム画面に追加（アプリをインストール）』を押してね！';
      const install = document.getElementById('a2hsInstall');
      install.hidden = !deferredInstallPrompt;
      try {
        const { bg, border, text } = historyButtonColors();
        banner.style.background = bg; banner.style.borderColor = border; banner.style.color = text;
        install.style.background = text; install.style.color = bg;
      } catch (error) { /* テーマ取得に失敗したら既定の見た目 */ }
    }
    document.getElementById('a2hsClose').addEventListener('click', () => {
      try { localStorage.setItem(A2HS_KEY, String(Date.now())); } catch (error) { /* 保存できなくても閉じる */ }
      updateA2hsBanner();
    });
    document.getElementById('a2hsInstall').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      updateA2hsBanner();
    });
    window.addEventListener('beforeinstallprompt', () => setTimeout(updateA2hsBanner, 0));
    window.addEventListener('appinstalled', () => setTimeout(updateA2hsBanner, 0));

    /* ===== 全体連絡をLINEで知らせる ===== */

    /* ===== 全体連絡カードの「…」メニュー（管理者のみ） ===== */
    const privateBadge = item => {
      if (!item.recipientIds || !item.recipientIds.length) return '';
      if (item.recipientIds.includes(data.userId)) return '<div><span class="private-badge">これはあなたあてに送られています</span></div>';
      const names = item.recipientIds.map(id => data.members.find(m => m.id === id)?.name).filter(Boolean);
      return `<div><span class="private-badge">個人あて：${escapeHtml(names.join('、') || '指定の部員')}</span></div>`;
    };
    const noticeMenu = item => `<div class="notice-menu-wrap"><button type="button" class="notice-menu-button" data-action="notice-menu" aria-label="この連絡のメニュー" aria-haspopup="true">⋯</button><div class="notice-menu" hidden>${item.recipientIds && item.recipientIds.length ? '' : `<button type="button" data-action="share-line" data-title="${escapeHtml(item.title)}">📲 LINEグループにも知らせる</button>`}<button type="button" class="is-danger" data-action="notice-delete" data-id="${escapeHtml(item.id)}">🗑 この投稿を削除する</button></div></div>`;
    const closeNoticeMenus = () => document.querySelectorAll('.notice-menu').forEach(menu => { menu.hidden = true; });
    function toggleNoticeMenu(button) {
      const menu = button.parentElement.querySelector('.notice-menu');
      const willOpen = menu.hidden;
      closeNoticeMenus();
      if (!willOpen) return;
      menu.hidden = false;
      const rect = button.getBoundingClientRect();
      const width = menu.offsetWidth || 210;
      menu.style.left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8)) + 'px';
      menu.style.top = (rect.bottom + 4) + 'px';
    }
    async function deleteNotice(id) {
      if (!data.isAdmin) return;
      const item = data.notices.find(row => row.id === id);
      if (!item) return;
      if (!window.confirm(`「${item.title}」を削除しますか？この操作は取り消せません。`)) return;
      const deleted = checkedData(await supabaseClient.from('announcements').delete().eq('id', id).eq('school_id', data.schoolId).select('id'));
      if (!deleted.length) throw new Error('削除できませんでした。すでに削除されているか、権限がありません。');
      await loadWorkspace(currentSession.user);
      showToast('全体連絡を削除しました');
    }
    document.addEventListener('click', event => { if (!event.target.closest('.notice-menu-wrap')) closeNoticeMenus(); });
    window.addEventListener('scroll', closeNoticeMenus, true);
    window.addEventListener('resize', closeNoticeMenus);
    const TUTTI_APP_URL = 'https://tutti-pi.vercel.app/';
    function shareAnnouncementToLine(title) {
      const text = ['【Tutti】新しい全体連絡が投稿されました！🎺', 'タイトル：' + title, '', '詳細の確認はこちら👇', TUTTI_APP_URL].join('\n');
      const link = document.createElement('a');
      link.href = 'https://line.me/R/msg/text/?' + encodeURIComponent(text);
      link.target = '_blank'; link.rel = 'noopener noreferrer';
      document.body.appendChild(link); link.click(); link.remove();
    }
    const lineShareButton = (title, compact) => `<button type="button" class="line-share-button${compact ? ' compact' : ''}" data-action="share-line" data-title="${escapeHtml(title)}">${compact ? '📲 LINE' : '📲 LINEグループにも知らせる'}</button>`;
    const installAppButton = document.getElementById('installAppButton');
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      deferredInstallPrompt = event;
      installAppButton.hidden = false;
    });
    installAppButton.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      await deferredInstallPrompt.userChoice;
      deferredInstallPrompt = null;
      installAppButton.hidden = true;
    });
    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      installAppButton.hidden = true;
    });
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(error => console.error('Service Worker registration failed', error)));
    }

    /* ===== デモ体験モード =====
       架空の部活データをメモリ上だけで動かします。本物のSupabase（DB・認証・ストレージ）には一切アクセスしません。
       ページを再読み込みすると、すべて最初の状態に戻ります。 */
    const DEMO_USER_ID = 'demo-user';
    const DEMO_SCHOOL_ID = 'demo-school';
    function createDemoBackend() {
      let seq = 0;
      const nid = prefix => `${prefix}-${++seq}`;
      const S = DEMO_SCHOOL_ID;
      const today = dayKey(new Date());
      const jst = (key, hhmm) => `${key}T${hhmm}:00+09:00`;
      const ago = days => new Date(Date.now() - days * 86400000).toISOString();
      const copy = row => ({ ...row });
      const files = {};
      const member = (id, name, part, grade, admin) => ({ user_id: id, school_id: S, full_name: name, part, grade, grade_as_of: today, is_admin: admin });
      const db = {
        schools: [{ id: S, school_name: '青葉ヶ丘高校', club_name: 'オーケストラ部', invite_code: 'DEMO00000000' }],
        profiles: [{ id: DEMO_USER_ID, school_id: S, full_name: '高橋 澪', part: 'Violin', grade: 3, grade_as_of: today, is_admin: true, is_onboarded: true }],
        school_memberships: [
          member(DEMO_USER_ID, '高橋 澪', 'Violin', 3, true),
          member('m-nakamura', '中村 蒼', 'Cello', 3, true),
          member('m-inoue', '井上 莉子', 'Clarinet', 3, false),
          member('m-sasaki', '佐々木 凛', 'Flute', 2, false),
          member('m-yamaguchi', '山口 陽斗', 'Trumpet', 2, false),
          member('m-shimizu', '清水 大和', 'Contrabass', 2, false),
          member('m-hayashi', '林 茜', 'Oboe', 2, false),
          member('m-watanabe', '渡辺 光', 'Violin', 2, false),
          member('m-morita', '森田 ひなた', 'Viola', 1, false),
          member('m-kimura', '木村 湊', 'Horn', 1, false),
          member('m-matsumoto', '松本 翔', 'Percussion', 1, false),
          member('m-saito', '斎藤 結衣', 'Violin', 1, false)
        ],
        schedules: [], schedule_items: [], reports: [], songs: [], announcements: [],
        club_settings: [{ school_id: S, theme_page: '#f3f5ef', theme_ink: '#19332f', theme_font: 'DM Sans' }],
        equipment_items: [], equipment_loans: [], equipment_ledger: []
      };
      const addEvent = (offset, start, end, title, place, detail, menus = []) => {
        const key = shiftDay(offset), id = nid('sch');
        db.schedules.push({ id, school_id: S, title, content: detail, location: place, starts_at: jst(key, start), ends_at: end ? jst(key, end) : null, starts_time_set: true });
        menus.forEach((menu, index) => db.schedule_items.push({ id: nid('itm'), school_id: S, schedule_id: id, title: menu[2], start_time: `${menu[0]}:00`, end_time: menu[1] ? `${menu[1]}:00` : null, sort_order: index }));
      };
      addEvent(0, '16:00', '18:00', '全体合奏', '音楽室', '文化祭ステージに向けた全体合奏です。楽器・譜面・筆記用具を忘れずに。', [['16:00', '16:20', 'チューニング・ボウイング確認'], ['16:20', '17:20', '新世界より 第4楽章'], ['17:20', '18:00', 'カルメン組曲 通し']]);
      addEvent(1, '15:45', '17:30', 'パート練習', '各教室', '弦・木管・金管・打楽器に分かれて練習します。');
      addEvent(3, '16:00', '17:30', '弦分奏', '第1音楽室', '弦楽器のみの分奏です。ボウイングと音程をそろえます。', [['16:00', '16:30', 'スケール・ボウイング'], ['16:30', '17:30', 'くるみ割り人形 花のワルツ']]);
      addEvent(4, '16:00', '17:30', '管分奏', '第2音楽室', '木管・金管の分奏です。バランスと音程を確認します。');
      addEvent(7, '13:00', '16:30', '定期演奏会リハーサル', '市民ホール', 'ホールの響きを確認します。現地集合・現地解散です。');
      addEvent(11, '10:30', '11:30', '文化祭ステージ', '体育館', '本番です。9:30までに音楽室へ集合してください。');
      addEvent(14, '16:00', '18:00', '全体合奏', '音楽室', '演奏会プログラムの通し練習です。');
      addEvent(-2, '16:00', '17:30', '基礎合奏', '音楽室', 'ロングトーンとスケール練習。');
      addEvent(-5, '16:00', '17:30', '弦分奏', '第1音楽室', 'ボウイングの確認をしました。');
      const report = (kind, who, title, reason, offset, arrival = null) => { const createdAt = ago(-offset + 0.02 * seq); db.reports.push({ id: nid('rep'), school_id: S, reporter_id: who, kind, report_date: shiftDay(offset), title, reason, arrival_at: arrival, photo_url: null, status: 'pending', created_at: createdAt, updated_at: createdAt }); };
      report('absence', 'm-sasaki', '練習を欠席します', '体調不良', 0);
      report('absence', 'm-yamaguchi', '練習に遅刻します', 'ほかの用事', 0, '17:00:00');
      report('absence', 'm-morita', '練習を欠席します', '通院', 1);
      report('purchase_repair', 'm-shimizu', 'コントラバスの弦（A線）', 'メンテナンス · 今週中 · 張りがだいぶ弱くなってきました。', -1);
      report('purchase_repair', 'm-hayashi', 'オーボエのリード', '消耗品 · 来週まで · 本番用に3本ほど追加したいです。', -2);
      report('lost_found', 'm-morita', '青いハンカチ', '第2音楽室の窓際で見つけました。', -1);
      const song = (title, composer, sort, query) => db.songs.push({ id: nid('song'), school_id: S, title, sort_reading: sort, composer, arranger: null, drive_url: null, youtube_url: `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`, audio_file_path: null });
      song('新世界より 第4楽章', 'ドヴォルザーク', 'Shinsekai Yori', 'Dvorak New World Symphony 4th movement');
      song('カルメン組曲', 'ビゼー', 'Carmen Suite', 'Bizet Carmen Suite');
      song('花のワルツ（くるみ割り人形より）', 'チャイコフスキー', 'Hana no Waltz', 'Tchaikovsky Waltz of the Flowers');
      song('交響曲第5番「運命」 第1楽章', 'ベートーヴェン', 'Symphony No.5', 'Beethoven Symphony 5 first movement');
      song('アイネ・クライネ・ナハトムジーク', 'モーツァルト', 'Eine kleine Nachtmusik', 'Mozart Eine kleine Nachtmusik');
      [['文化祭ステージの曲順が決まりました', '当日の曲順は ①新世界より 第4楽章 ②カルメン組曲 ③アンコール です。譜面は「楽譜・音源」から確認できます。', 1],
       ['譜面台の返却をお願いします', '合奏のあとに出した譜面台は、必ず倉庫に戻してください。貸出状況は「備品貸出」で見られます。', 2],
       ['定期演奏会 係決めフォーム', '今週金曜日までに、希望の係を入力してください。', 4]]
        .forEach(([title, body, days]) => db.announcements.push({ id: nid('ann'), school_id: S, author_id: DEMO_USER_ID, title, body, created_at: ago(days) }));
      /* DEMO_DECEMBER: 2026年12月にデモを開いたときだけ、12月分の予定・連絡・欠席を差し替える */
      if (today.startsWith('2026-12')) {
        db.schedules.length = 0; db.schedule_items.length = 0; db.announcements.length = 0;
        const dec = d => `2026-12-${String(d).padStart(2, '0')}`;
        const offsetOf = key => Math.round((Date.parse(key) - Date.parse(today)) / 86400000);
        const addOn = (d, start, end, title, place, detail, menus = []) => {
          const id = nid('sch');
          db.schedules.push({ id, school_id: S, title, content: detail, location: place, starts_at: jst(dec(d), start), ends_at: end ? jst(dec(d), end) : null, starts_time_set: true });
          menus.forEach((menu, index) => db.schedule_items.push({ id: nid('itm'), school_id: S, schedule_id: id, title: menu[2], start_time: `${menu[0]}:00`, end_time: menu[1] ? `${menu[1]}:00` : null, sort_order: index }));
        };
        const full = (d, detail) => addOn(d, '16:00', '18:00', '全体合奏', '音楽室', detail, [['16:00', '16:20', 'チューニング・ボウイング確認'], ['16:20', '17:10', '新世界より 第4楽章'], ['17:10', '18:00', 'カルメン組曲 通し']]);
        const part = d => addOn(d, '15:45', '17:30', 'パート練習', '各教室', '弦・木管・金管・打楽器に分かれて練習します。');
        const strings = d => addOn(d, '16:00', '17:30', '弦分奏', '第1音楽室', '弦楽器のみの分奏です。ボウイングと音程をそろえます。', [['16:00', '16:30', 'スケール・ボウイング'], ['16:30', '17:30', '花のワルツ（くるみ割り人形より）']]);
        const winds = d => addOn(d, '16:00', '17:30', '管分奏', '第2音楽室', '木管・金管の分奏です。バランスと音程を確認します。');
        const basics = d => addOn(d, '16:00', '17:30', '基礎合奏', '音楽室', 'ロングトーンとスケール練習。');
        full(1, '定期演奏会に向けた全体合奏です。楽器・譜面・筆記用具を忘れずに。');
        part(2); strings(3); winds(4);
        addOn(5, '09:00', '12:00', '全体合奏（午前）', '音楽室', '土曜の午前練習です。通し練習をします。');
        basics(7); full(8, '演奏会プログラムの通し練習です。'); part(9); strings(10); winds(11);
        addOn(12, '09:00', '12:00', '全体合奏（午前）', '音楽室', '本番まで1週間。曲間の入りと終わりを確認します。');
        addOn(13, '13:00', '16:30', '定期演奏会 ステージリハーサル', '市民ホール', 'ホールの響きを確認します。現地集合・現地解散です。');
        basics(14); full(15, '本番に向けて、曲の仕上げをします。'); part(16); strings(17);
        addOn(18, '16:00', '18:30', 'ゲネプロ（最終通し）', '音楽室', '衣装・並び順も本番と同じで通します。');
        addOn(19, '13:00', '17:00', '会場リハーサル', '市民ホール', '前日リハーサルです。搬入・音出し・最終確認をします。');
        addOn(20, '14:00', '16:00', '定期演奏会 本番', '市民ホール', '本番です。10:30までに市民ホールへ集合してください。');
        addOn(21, '16:00', '17:00', '片付け・反省会', '音楽室', '楽器の片付けと、演奏会の振り返りをします。');
        addOn(22, '16:00', '17:30', 'アンサンブル練習', '各教室', '好きなメンバーで小編成のアンサンブルを楽しみます。');
        addOn(23, '16:00', '17:30', '全体合奏', '音楽室', '年内最後の全体合奏です。');
        addOn(24, '13:00', '15:00', '楽器メンテナンス', '音楽室', '終業式のあと、楽器のお手入れと備品の点検をします。');
        addOn(25, '09:00', '12:00', '冬休み練習', '音楽室', '冬休みの午前練習です。');
        addOn(26, '09:00', '12:00', '冬休み練習', '音楽室', '冬休みの午前練習です。');
        addOn(28, '10:00', '12:00', '大掃除・納会', '音楽室', '年内の最終日です。みんなで大掃除をして、納会をします。');

        const hasAbsence = (who, key) => db.reports.some(r => r.kind === 'absence' && r.reporter_id === who && r.report_date === key);
        const away = (d, who, reason) => { const key = dec(d); if (!hasAbsence(who, key)) report('absence', who, '練習を欠席します', reason, offsetOf(key)); };
        const late = (d, who, reason, arrival) => { const key = dec(d); if (!hasAbsence(who, key)) report('absence', who, '練習に遅刻します', reason, offsetOf(key), arrival + ':00'); };
        late(1, 'm-watanabe', '習い事', '16:45'); away(1, 'm-kimura', '家の用事');
        away(2, 'm-saito', '習い事'); late(3, 'm-inoue', '委員会', '16:30'); away(4, 'm-hayashi', '家の用事');
        away(5, 'm-matsumoto', '他部活への参加'); late(7, 'm-sasaki', '委員会', '16:30'); away(8, 'm-shimizu', '体調不良');
        late(9, 'm-yamaguchi', 'ほかの用事', '17:00'); away(10, 'm-nakamura', '公欠'); away(11, 'm-inoue', '習い事');
        late(12, 'm-kimura', '習い事', '10:00'); away(15, 'm-saito', '体調不良'); away(16, 'm-watanabe', '家の用事');
        late(17, 'm-morita', '委員会', '16:30'); away(22, 'm-hayashi', 'ほかの用事'); away(25, 'm-matsumoto', '家族の用事');
        report('purchase_repair', 'm-watanabe', 'ヴァイオリン用の松脂', '消耗品 · 今週中 · 残りわずかになってきました。', -3);
        report('lost_found', 'm-kimura', '黒いチューナーケース', '音楽室の棚の上で見つけました。', -2);

        [['定期演奏会の集合時間が決まりました', '12/20（日）は10:30に市民ホールへ集合です。楽器・譜面・黒い服装を忘れずに。', 0.2],
         ['冬休み中の練習日程', '12/25（金）・26（土）は9:00〜12:00に音楽室で練習です。12/28（月）は大掃除・納会です。', 1],
         ['譜面台の返却をお願いします', '合奏のあとに出した譜面台は、必ず倉庫に戻してください。貸出状況は「備品貸出」で見られます。', 3],
         ['定期演奏会 係決めフォーム', '今週金曜日までに、希望の係を入力してください。', 5],
         ['演奏会の曲順が決まりました', '①新世界より 第4楽章 ②カルメン組曲 ③花のワルツ ④アンコール です。譜面は「楽譜・音源」から確認できます。', 7]]
          .forEach(([title, body, days]) => db.announcements.push({ id: nid('ann'), school_id: S, author_id: DEMO_USER_ID, title, body, created_at: ago(days) }));
      }
      const item = (name, total) => { const id = nid('eq'); db.equipment_items.push({ id, school_id: S, name, total_count: total }); return id; };
      const stand = item('譜面台', 30), metro = item('メトロノーム', 6), tuner = item('チューナー', 8), mute = item('弱音器（ミュート）', 5);
      const ledgerItem = (name, category, management_code, condition, usage_status, current_user_name, shareable_to_gatti, notes) => db.equipment_ledger.push({ id: nid('ledger'), school_id: S, name, category, management_code, condition, usage_status, current_user_name, shareable_to_gatti, notes, updated_at: new Date().toISOString(), updated_by: DEMO_USER_ID });
      ledgerItem('ヴァイオリン 1号機', '弦楽器', 'STR-001', '良好', '使用中', '高橋 澪', false, '弓・ケース付き');
      ledgerItem('譜面台 A', '備品', 'SUP-014', '良好', '空き（保管中）', null, false, '倉庫入口に保管');
      ledgerItem('トランペット 2号機', '管楽器', 'WND-002', '要調整', '修理・調整中', null, true, '第3ピストンの動作を確認');
      const loan = (itemId, who, part, quantity, days) => db.equipment_loans.push({ id: nid('loan'), school_id: S, item_id: itemId, borrower_id: who, borrower_part: part, quantity, borrowed_at: ago(days), returned_at: null });
      loan(stand, 'm-yamaguchi', 'Trumpet', 6, 0.3); loan(stand, 'm-sasaki', 'Flute', 4, 1);
      loan(metro, 'm-matsumoto', 'Percussion', 2, 0.5); loan(tuner, 'm-inoue', 'Clarinet', 1, 2); loan(mute, 'm-yamaguchi', 'Trumpet', 2, 1);

      const withDefaults = (table, value) => {
        const base = { id: nid(table.slice(0, 3)), school_id: S };
        if (table === 'reports') Object.assign(base, { reporter_id: DEMO_USER_ID, status: 'pending', arrival_at: null, photo_url: null, created_at: new Date().toISOString() });
        if (table === 'announcements') Object.assign(base, { author_id: DEMO_USER_ID, created_at: new Date().toISOString() });
        if (table === 'songs') Object.assign(base, { arranger: null, drive_url: null, youtube_url: null, audio_file_path: null });
        if (table === 'equipment_loans') Object.assign(base, { returned_at: null, borrowed_at: new Date().toISOString() });
        if (table === 'equipment_ledger') Object.assign(base, { management_code: null, current_user_name: null, shareable_to_gatti: false, notes: null, updated_at: new Date().toISOString(), updated_by: DEMO_USER_ID });
        return { ...base, ...value };
      };
      const sortKey = value => (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) ? Date.parse(value) : value;
      class DemoQuery {
        constructor(table) { this.table = table; this.op = 'select'; this.filters = []; this.sortBy = null; this.max = null; this.mode = 'many'; this.returning = false; this.payload = null; }
        select() { if (this.op !== 'select') this.returning = true; return this; }
        insert(value) { this.op = 'insert'; this.payload = value; return this; }
        update(value) { this.op = 'update'; this.payload = value; return this; }
        delete() { this.op = 'delete'; return this; }
        eq(column, value) { this.filters.push(row => row[column] === value); return this; }
        in(column, values) { this.filters.push(row => values.includes(row[column])); return this; }
        is(column, value) { this.filters.push(row => (row[column] ?? null) === value); return this; }
        order(column, options = {}) { this.sortBy = { column, ascending: options.ascending !== false }; return this; }
        limit(count) { this.max = count; return this; }
        maybeSingle() { this.mode = 'maybe'; return this; }
        single() { this.mode = 'single'; return this; }
        then(resolve, reject) { return Promise.resolve().then(() => this.run()).then(resolve, reject); }
        run() {
          const rows = db[this.table];
          if (!rows) return { data: null, error: { code: 'PGRST205', message: `${this.table} is not available in the demo` } };
          const match = row => this.filters.every(test => test(row));
          let out = [];
          if (this.op === 'select') {
            out = rows.filter(match).map(copy);
            if (this.sortBy) {
              const { column, ascending } = this.sortBy;
              out.sort((a, b) => {
                const x = sortKey(a[column]), y = sortKey(b[column]);
                const result = (typeof x === 'string' && typeof y === 'string') ? x.localeCompare(y, 'ja') : (x > y ? 1 : x < y ? -1 : 0);
                return ascending ? result : -result;
              });
            }
            if (this.max != null) out = out.slice(0, this.max);
          } else if (this.op === 'insert') {
            for (const value of (Array.isArray(this.payload) ? this.payload : [this.payload])) {
              if (this.table === 'equipment_items' && rows.some(row => row.name === value.name)) return { data: null, error: { code: '23505', message: 'duplicate' } };
              const row = withDefaults(this.table, value);
              rows.push(row);
              out.push(copy(row));
            }
          } else if (this.op === 'update') {
            rows.filter(match).forEach(row => { Object.assign(row, this.payload); if (this.table === 'reports' || this.table === 'equipment_ledger') { row.updated_at = new Date().toISOString(); row.updated_by = DEMO_USER_ID; } out.push(copy(row)); });
          } else {
            for (let index = rows.length - 1; index >= 0; index--) {
              if (!match(rows[index])) continue;
              const [gone] = rows.splice(index, 1);
              out.unshift(copy(gone));
              if (this.table === 'equipment_items') db.equipment_loans = db.equipment_loans.filter(row => row.item_id !== gone.id);
            }
          }
          if (this.op !== 'select' && !this.returning) return { data: null, error: null };
          if (this.mode === 'maybe') return { data: out[0] ?? null, error: null };
          if (this.mode === 'single') return out.length === 1 ? { data: out[0], error: null } : { data: null, error: { code: 'PGRST116', message: '対象が見つかりません。' } };
          return { data: out, error: null };
        }
      }
      const nothing = async () => ({ data: null, error: null });
      const unavailable = async () => ({ data: null, error: { message: 'デモ体験中は使えない機能です。' } });
      const rpcHandlers = {
        is_school_owner: async () => ({ data: false, error: null }),
        register_push_subscription: nothing,
        unregister_push_subscription: nothing,
        save_schedule: async args => {
          if (!args.p_title || !args.p_date) return { data: null, error: { message: '入力内容を確認してください。' } };
          const fields = { title: args.p_title, location: args.p_location, content: args.p_content || '', starts_at: `${args.p_date}T${args.p_start || '00:00'}:00+09:00`, ends_at: args.p_end ? `${args.p_date}T${args.p_end}:00+09:00` : null, starts_time_set: Boolean(args.p_start) };
          let row = args.p_id ? db.schedules.find(item => item.id === args.p_id) : null;
          if (row) Object.assign(row, fields);
          else { row = { id: nid('sch'), school_id: S, ...fields }; db.schedules.push(row); }
          db.schedule_items = db.schedule_items.filter(item => item.schedule_id !== row.id);
          (args.p_items || []).forEach((menu, index) => db.schedule_items.push({ id: nid('itm'), school_id: S, schedule_id: row.id, title: menu.title, start_time: menu.start ? `${menu.start}:00` : null, end_time: menu.end ? `${menu.end}:00` : null, sort_order: index }));
          return { data: row.id, error: null };
        },
        borrow_equipment_item: async args => {
          const target = db.equipment_items.find(row => row.id === args.p_item_id);
          if (!target) return { data: null, error: { message: '備品が見つかりません。' } };
          const out = db.equipment_loans.filter(row => row.item_id === target.id && !row.returned_at).reduce((sum, row) => sum + row.quantity, 0);
          if (args.p_quantity > target.total_count - out) return { data: null, error: { message: '空きが足りません。' } };
          db.equipment_loans.push({ id: nid('loan'), school_id: S, item_id: target.id, borrower_id: DEMO_USER_ID, borrower_part: args.p_part, quantity: args.p_quantity, borrowed_at: new Date().toISOString(), returned_at: null });
          return { data: null, error: null };
        },
        set_equipment_ledger_status: async args => {
          const row = db.equipment_ledger.find(item => item.id === args.p_item_id);
          if (!row || !equipmentLedgerStatuses.includes(args.p_usage_status)) return { data: null, error: { message: '台帳項目または使用ステータスが見つかりません。' } };
          row.usage_status = args.p_usage_status;
          row.current_user_name = args.p_usage_status === '空き（保管中）' ? null : args.p_current_user_name;
          row.updated_at = new Date().toISOString();
          row.updated_by = DEMO_USER_ID;
          return { data: null, error: null };
        },
        return_equipment_loan: async args => {
          const row = db.equipment_loans.find(item => item.id === args.p_loan_id);
          if (row) row.returned_at = new Date().toISOString();
          return { data: null, error: null };
        }
      };
      const fnHandlers = {
        'manage-member': async body => {
          const targetUserId = body.action === 'update-self' ? DEMO_USER_ID : body.targetUserId;
          const row = db.school_memberships.find(item => item.user_id === targetUserId && (!body.schoolId || item.school_id === body.schoolId));
          if (!row) return { data: { error: '部員が見つかりません。' }, error: null };
          if (body.action === 'delete') {
            if (row.user_id === DEMO_USER_ID) return { data: { error: 'デモ体験中は、自分自身は削除できません。' }, error: null };
            db.school_memberships.splice(db.school_memberships.indexOf(row), 1);
          } else {
            if (row.user_id === DEMO_USER_ID && body.isAdmin === false) return { data: { error: 'デモ体験中は、自分の権限は変更できません。' }, error: null };
            if (body.fullName !== undefined) row.full_name = body.fullName;
            if (body.part !== undefined) row.part = body.part;
            if (body.grade !== undefined) { row.grade = body.grade; row.grade_as_of = body.grade === null ? null : today; }
            if (body.isAdmin !== undefined) row.is_admin = body.isAdmin;
          }
          return { data: { ok: true }, error: null };
        },
        'join-group': async () => ({ data: { error: 'デモ体験中は団体に参加できません。登録してからお試しください。' }, error: null }),
        'send-announcement-push': nothing,
        'send-organization-welcome': nothing
      };
      return {
        from: table => new DemoQuery(table),
        rpc: async (name, args = {}) => rpcHandlers[name] ? rpcHandlers[name](args) : unavailable(),
        functions: { invoke: async (name, options = {}) => fnHandlers[name] ? fnHandlers[name](options.body || {}) : unavailable() },
        storage: { from: () => ({
          upload: async (path, file) => { try { files[path] = URL.createObjectURL(file); } catch (error) { /* ignore */ } return { data: { path }, error: null }; },
          createSignedUrl: async path => files[path] ? { data: { signedUrl: files[path] }, error: null } : { data: null, error: { message: 'demo' } },
          getPublicUrl: path => ({ data: { publicUrl: files[path] || '' } }),
          remove: async () => ({ data: [], error: null })
        }) },
        auth: {
          signOut: async () => { exitDemo(); return { error: null }; },
          getSession: async () => ({ data: { session: null }, error: null }),
          onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
          resend: nothing, verifyOtp: unavailable, signUp: unavailable, signInWithPassword: unavailable
        },
        channel: () => { const channel = { on() { return channel; }, subscribe() { return channel; } }; return channel; },
        removeChannel: () => {}
      };
    }
    function startDemo() {
      recordAccess('demo');
      demoActive = true;
      supabaseClient = createDemoBackend();
      currentSession = { user: { id: DEMO_USER_ID, email: 'demo@example.invalid', user_metadata: {} } };
      currentProfile = null;
      loadSequence++;
      data = emptyWorkspace();
      activePage = 'home';
      authMessage = '';
      document.getElementById('demoBanner').hidden = false;
      loadWorkspace(currentSession.user, DEMO_SCHOOL_ID).catch(error => {
        console.error('Demo failed to start', error);
        exitDemo();
        showToast('デモを開始できませんでした');
      });
    }
    function exitDemo({ toSignup = false } = {}) {
      stopTunerMic();
      stopMetronome();
      if (tunerState.referenceOscillator) { try { tunerState.referenceOscillator.stop(); } catch {} tunerState.referenceOscillator = null; }
      demoActive = false;
      supabaseClient = realSupabaseClient;
      realtimeChannel = null;
      currentSession = null;
      currentProfile = null;
      loadSequence++;
      data = emptyWorkspace();
      activePage = 'home';
      authMode = toSignup ? 'signup' : 'signin';
      if (toSignup) signupType = 'create';
      authMessage = '';
      closeModal();
      document.getElementById('demoBanner').hidden = true;
      render();
      document.getElementById('authGate').scrollTop = 0;
      realSupabaseClient.auth.getSession().then(({ data: sessionData }) => { if (sessionData?.session && !demoActive) applySession(sessionData.session); }).catch(() => {});
    }
    realSupabaseClient.auth.onAuthStateChange((event, session) => {
      window.setTimeout(() => {
        if (demoActive) return;
        if (event === 'TOKEN_REFRESHED' && session?.user?.id === currentSession?.user?.id && (currentProfile || onboardingRequired)) {
          currentSession = session;
          return;
        }
        applySession(session);
      }, 0);
    });
    realSupabaseClient.auth.getSession().then(({ data: sessionData, error }) => {
      if (demoActive) return;
      if (error) { authMessage = 'Supabase Authに接続できませんでした。'; render(); return; }
      applySession(sessionData.session);
    });
    render();
