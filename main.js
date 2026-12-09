/* ============================================================================
   バズりペンギンの情報社会テレビ局 (main.js)
   情報I 第1章（教科書 p.4〜p.11）：データ/情報/知識・Society 5.0・AI/IoT/XR・
   情報の3特性拡散シミュレータ・フィルターバブル/エコーチェンバー・一次情報・デジタルデバイド
   ============================================================================ */

(() => {
    'use strict';

    const $id = (id) => document.getElementById(id);
    const setText = (id, text) => { const el = $id(id); if (el) el.textContent = text; };
    const setHtml = (id, html) => { const el = $id(id); if (el) el.innerHTML = html; };

    function showFeedback(id, html, isOk) {
        const el = $id(id);
        if (!el) return;
        el.innerHTML = html;
        el.className = `feedback-box show ${isOk ? 'ok' : 'ng'}`;
    }

    function hideFeedback(id) {
        const el = $id(id);
        if (!el) return;
        el.className = 'feedback-box';
        el.innerHTML = '';
    }

    /* ===== 選択肢シャッフル ＆ 昇進試験・均等分散バランス配置 ===== */
    function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function buildBalancedSlots(count, optionCount = 4) {
        const slots = [];
        const fullSets = Math.floor(count / optionCount);
        const rem = count % optionCount;
        for (let s = 0; s < fullSets; s++) {
            for (let k = 0; k < optionCount; k++) slots.push(k);
        }
        if (rem > 0) {
            const extra = shuffleArray(Array.from({ length: optionCount }, (_, k) => k)).slice(0, rem);
            slots.push(...extra);
        }
        return shuffleArray(slots);
    }

    function buildBalancedExamOptions(q, targetSlot) {
        const correctText = q.opts[q.ans];
        const distractors = shuffleArray(q.opts.filter((_, idx) => idx !== q.ans));
        const ordered = distractors.slice();
        ordered.splice(targetSlot, 0, correctText);
        return { ordered, ansIdx: targetSlot };
    }

    /* ===== オーディオエンジン（魔王魂BGM初期OFF・preload='none' / SE独立ON） ===== */
    class StudioAudio {
        constructor() {
            this.ctx = null;
            this.bgmEnabled = false; // デフォルトOFF厳守
            this.seEnabled = true;
            this.currentTrack = null;
            this.bgmTitle = this._makeAudio('./bgm_title.mp3', 0.24);
            this.bgmMain = this._makeAudio('./bgm_main.mp3', 0.22);
        }

        _makeAudio(src, vol) {
            try {
                const a = new Audio(src);
                a.preload = 'none';
                a.loop = true;
                a.volume = vol;
                return a;
            } catch (e) {
                return null;
            }
        }

        ensureCtx() {
            if (!this.ctx) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (Ctx) this.ctx = new Ctx();
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume().catch(() => {});
            }
            return this.ctx;
        }

        tone(freq, dur = 0.11, type = 'triangle', gainVal = 0.13, delay = 0) {
            if (!this.seEnabled) return;
            const ctx = this.ensureCtx();
            if (!ctx) return;
            try {
                const t = ctx.currentTime + delay;
                const osc = ctx.createOscillator();
                const g = ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, t);
                g.gain.setValueAtTime(gainVal, t);
                g.gain.exponentialRampToValueAtTime(0.001, t + dur);
                osc.connect(g);
                g.connect(ctx.destination);
                osc.start(t);
                osc.stop(t + dur);
            } catch (e) {}
        }

        syncBgm(scene) {
            const target = scene === 'title' ? this.bgmTitle : this.bgmMain;
            if (!this.bgmEnabled) {
                this.stopAllBgm();
                return;
            }
            if (!target) return;
            if (this.currentTrack === target && !target.paused) return;
            this.stopAllBgm();
            this.currentTrack = target;
            target.play().catch(() => {});
        }

        stopAllBgm() {
            [this.bgmTitle, this.bgmMain].forEach(a => {
                if (a && !a.paused) a.pause();
            });
        }

        toggleBgm(btn, scene) {
            this.bgmEnabled = !this.bgmEnabled;
            if (btn) {
                btn.textContent = this.bgmEnabled ? '🎵 BGM: ON' : '🎵 BGM: OFF';
                btn.classList.toggle('is-on', this.bgmEnabled);
                btn.setAttribute('aria-pressed', String(this.bgmEnabled));
            }
            this.syncBgm(scene);
        }

        toggleSe(btn) {
            this.seEnabled = !this.seEnabled;
            if (btn) {
                btn.textContent = this.seEnabled ? '🔊 SE: ON' : '🔇 SE: OFF';
                btn.classList.toggle('is-on', this.seEnabled);
                btn.setAttribute('aria-pressed', String(this.seEnabled));
            }
            if (this.seEnabled) this.playPop();
        }

        playClick() { this.tone(760, 0.045, 'triangle', 0.12); }
        playPop() {
            this.tone(540, 0.06, 'sine', 0.14, 0);
            this.tone(860, 0.08, 'sine', 0.12, 0.04);
        }
        playAlarm() {
            this.tone(440, 0.11, 'sawtooth', 0.12, 0);
            this.tone(330, 0.14, 'sawtooth', 0.12, 0.1);
        }
        playStamp() {
            this.tone(160, 0.14, 'triangle', 0.22, 0);
            this.tone(660, 0.09, 'sine', 0.12, 0.04);
        }
        playSuccess() {
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.13, 'triangle', 0.16, i * 0.06));
        }
        playWrong() {
            this.tone(210, 0.14, 'sawtooth', 0.14, 0);
            this.tone(150, 0.22, 'sawtooth', 0.14, 0.11);
        }
        playFanfare() {
            [
                { f: 523.25, t: 0.00, d: 0.13 },
                { f: 659.25, t: 0.12, d: 0.13 },
                { f: 783.99, t: 0.24, d: 0.13 },
                { f: 1046.5, t: 0.37, d: 0.44 }
            ].forEach(n => this.tone(n.f, n.d, 'triangle', 0.18, n.t));
        }
    }

    const audio = new StudioAudio();

    /* ===== スタジオスタンプ演出 ===== */
    let stampTimer = null;
    function flashStamp(label = '収録OK!') {
        const ov = $id('stamp-overlay');
        if (!ov) return;
        setText('stamp-label', label);
        audio.playStamp();
        ov.classList.add('show');
        if (stampTimer) clearTimeout(stampTimer);
        stampTimer = setTimeout(() => ov.classList.remove('show'), 900);
    }

    function hideStamp() {
        const ov = $id('stamp-overlay');
        if (ov) ov.classList.remove('show');
        if (stampTimer) {
            clearTimeout(stampTimer);
            stampTimer = null;
        }
    }

    /* ===== 全体状態 ===== */
    const state = {
        currentScreen: 'title',
        unlocked: { rec1: true, rec2: false, rec3: false, rec4: false, rec5: false },
        completed: { rec1: false, rec2: false, rec3: false, rec4: false, rec5: false },
        examPerfect: false
    };

    function updateStepper() {
        document.querySelectorAll('#studio-stepper .step-pill').forEach(pill => {
            const key = pill.dataset.step;
            pill.disabled = !state.unlocked[key];
            pill.classList.toggle('active', state.currentScreen === key);
            pill.classList.toggle('done', !!state.completed[key] && state.currentScreen !== key);
        });
    }

    function showScreen(name) {
        hideStamp();
        state.currentScreen = name;
        document.querySelectorAll('.screen').forEach(sec => {
            sec.classList.toggle('active', sec.id === `screen-${name}`);
        });
        updateStepper();
        audio.syncBgm(name);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (name === 'rec3') drawRec3Network();
    }

    /* ===== 虎の巻モーダル（教科書 p.4〜p.11 完全要約） ===== */
    const TORA_TABS = [
        {
            label: '📊 データ→知識',
            html: `
                <div class="tora-card">
                    <h4>データ・情報・知識の関係（教科書 p.4）</h4>
                    <ul>
                        <li><strong>データ</strong>：観測・調査で得られた個々の事実（例：<code>7:00, 5℃</code>）。</li>
                        <li><strong>情報</strong>：データに意味や文脈を付け、行動・意思決定の判断材料になるもの（例：<code>7時の気温は5℃</code>）。</li>
                        <li><strong>知識</strong>：課題解決に役立つように情報を体系化したもの（例：<code>晴れた日の朝は寒い</code>）。</li>
                        <li><strong>ビッグデータ</strong>：単に大量なだけでなく、リアルタイムに収集・更新・蓄積される多様な形式のデータ群。</li>
                    </ul>
                </div>
                <div class="tora-card">
                    <h4>社会の変遷と Society 5.0（教科書 p.5）</h4>
                    <p><strong>狩猟社会 → 農耕社会 → 工業社会 → 情報社会 → Society 5.0</strong>。高度ICTを活用して経済発展と社会的課題の解決を両立する、人間中心の新しい社会！</p>
                </div>
            `
        },
        {
            label: '🤖 AI・IoT・XR',
            html: `
                <div class="tora-card">
                    <h4>新しい社会を実現する情報技術（教科書 p.6〜7）</h4>
                    <ul>
                        <li><strong>AI（人工知能）</strong>：機械学習・自然言語処理・<strong>生成AI</strong>など。著作権やプライバシーへの配慮が必須。</li>
                        <li><strong>IoT（Internet of Things）</strong>：家電やセンサなどあらゆる「モノ」がネット接続して相互通信する環境。</li>
                        <li><strong>VR（仮想現実）</strong>：利用者が完全に仮想空間へ没入する技術。</li>
                        <li><strong>AR（拡張現実）</strong>：現実空間に画像・案内などの情報を付加する技術（例：スマホでの服の試着・地図案内）。</li>
                        <li><strong>MR（複合現実）</strong>：現実空間と仮想環境を融合させて操作する技術（例：建設現場の3D構造物融合）。VR/AR/MRの総称を <strong>XR</strong> という。</li>
                        <li><strong>DX（デジタル・トランスフォーメーション）</strong>：デジタル技術で製品・サービス・ビジネスモデル自体を変革すること。</li>
                    </ul>
                </div>
            `
        },
        {
            label: '🔥 情報の特性',
            html: `
                <div class="tora-card">
                    <h4>情報の3大特性（教科書 p.8〜9・2025共テ頻出！）</h4>
                    <ul>
                        <li><strong>残存性</strong>：一度生じた情報は人に渡しても手元から消えず、デジタル記録や他人のスクショは完全に消すことが極めて難しい。</li>
                        <li><strong>複製性</strong>：デジタル情報は劣化せず短時間で大量にコピーできる。</li>
                        <li><strong>伝播性</strong>：SNSやネットを通じて一瞬で世界中に広まりやすい。</li>
                    </ul>
                </div>
                <div class="tora-card">
                    <h4>情報の個別性・目的性 ＆ SNS炎上（p.9〜10）</h4>
                    <ul>
                        <li><strong>個別性</strong>：受け取る人によって情報の価値や評価が異なる性質。</li>
                        <li><strong>目的性</strong>：発信者や受信者の意図が介在する性質。</li>
                        <li>ネットは完全な匿名ではなく、誹謗中傷・脅迫・犯罪予告などは<strong>技術的に発信元が特定され法的処罰の対象</strong>になる！</li>
                    </ul>
                </div>
            `
        },
        {
            label: '🫧 泡・デマ・デバイド',
            html: `
                <div class="tora-card">
                    <h4>フィルターバブル ＆ エコーチェンバー（p.11・2024進研模試）</h4>
                    <ul>
                        <li><strong>フィルターバブル</strong>：利用履歴に基づくおすすめ機能で、自分の好みに合う情報ばかり届き、反対の意見が排除されて「情報の泡」に包まれる状態。</li>
                        <li><strong>エコーチェンバー</strong>：似た考えの人ばかりが集まるSNS等で、自分の意見に賛同ばかり返ってきて特定の主張が増幅・過信される現象。</li>
                        <li><strong>対策</strong>：意識的に<strong>異なる意見</strong>にも触れ、二次情報（まとめ記事等）だけでなく<strong>一次情報（公式発表・原典）</strong>を複数比較する！</li>
                    </ul>
                </div>
                <div class="tora-card">
                    <h4>健康・デジタルデバイド・シティズンシップ（p.11・2026本試）</h4>
                    <ul>
                        <li><strong>テクノストレス</strong>：ICTに適応できない<strong>テクノ不安症</strong>と、過度に依存する<strong>テクノ依存症</strong>。</li>
                        <li><strong>デジタルデバイド（情報格差）</strong>：ICT機器や活用スキルの有無による格差。個人PC必須の電子申請は、機器を持たない人が利用できず<strong>格差を解消できない</strong>点に注意！</li>
                        <li><strong>デジタル・シティズンシップ</strong>：ICTを適切に活用し責任ある市民として社会に積極的に関与する能力。</li>
                    </ul>
                </div>
            `
        }
    ];

    let toraModal = null;
    if (window.LegoUI) {
        toraModal = window.LegoUI.createToraModal({
            modalId: 'studio-tora-modal',
            title: '📘 情報社会テレビ局 収録の虎の巻（教科書 第1章 p.4〜p.11）',
            tabs: TORA_TABS
        });
    }

    /* ========================================================================
       収録①：データ → 情報 → 知識 ＆ Society 5.0（教科書 p.4〜5）
       ======================================================================== */
    const R1_CARDS = [
        { id: 'c_data', tier: 'data', label: '「7:00，5℃」' },
        { id: 'c_info', tier: 'info', label: '「7時の気温は5℃」' },
        { id: 'c_know', tier: 'know', label: '「晴れた日の朝は寒い」' }
    ];

    const r1 = {
        cards: [],
        selectedCardId: null,
        placed: { data: null, info: null, know: null },
        stepADone: false,
        stepBDone: false
    };

    function renderRec1StepA() {
        ['data', 'info', 'know'].forEach(t => {
            const slotEl = document.querySelector(`#r1-slots .tier-slot[data-tier="${t}"]`);
            const bodyEl = $id(`slot-${t}`);
            const cId = r1.placed[t];
            const card = R1_CARDS.find(c => c.id === cId);
            if (slotEl) {
                slotEl.classList.toggle('filled', !!card);
                slotEl.classList.remove('ok', 'ng');
            }
            if (bodyEl) {
                bodyEl.textContent = card ? card.label : 'ここをクリックして配置';
            }
        });

        const tray = $id('r1-card-tray');
        if (tray) {
            tray.innerHTML = '';
            const usedIds = new Set(Object.values(r1.placed).filter(Boolean));
            r1.cards.forEach(c => {
                const b = document.createElement('button');
                b.type = 'button';
                const isUsed = usedIds.has(c.id);
                b.className = `drag-card-btn ${r1.selectedCardId === c.id ? 'selected' : ''} ${isUsed ? 'used' : ''}`;
                b.textContent = c.label;
                b.disabled = isUsed || r1.stepADone;
                b.addEventListener('click', () => {
                    audio.playClick();
                    r1.selectedCardId = (r1.selectedCardId === c.id) ? null : c.id;
                    renderRec1StepA();
                });
                tray.appendChild(b);
            });
        }

        const allFilled = !!(r1.placed.data && r1.placed.info && r1.placed.know);
        const chkBtn = $id('btn-r1-checkA');
        if (chkBtn) {
            chkBtn.disabled = !allFilled || r1.stepADone;
            chkBtn.classList.toggle('pulse-cta', allFilled && !r1.stepADone);
        }
    }

    function initRec1() {
        r1.cards = shuffleArray(R1_CARDS);

        document.querySelectorAll('#r1-slots .tier-slot').forEach(slotEl => {
            slotEl.addEventListener('click', () => {
                if (r1.stepADone) return;
                const tier = slotEl.dataset.tier;
                if (r1.selectedCardId) {
                    r1.placed[tier] = r1.selectedCardId;
                    r1.selectedCardId = null;
                    audio.playPop();
                    renderRec1StepA();
                } else if (r1.placed[tier]) {
                    r1.placed[tier] = null;
                    audio.playClick();
                    renderRec1StepA();
                } else {
                    // 未選択なら先頭の未使用カードを自動配置（親切操作）
                    const usedIds = new Set(Object.values(r1.placed).filter(Boolean));
                    const nextCard = r1.cards.find(c => !usedIds.has(c.id));
                    if (nextCard) {
                        r1.placed[tier] = nextCard.id;
                        audio.playPop();
                        renderRec1StepA();
                    }
                }
            });
        });

        const resetBtn = $id('btn-r1-resetA');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (r1.stepADone) return;
                r1.placed = { data: null, info: null, know: null };
                r1.selectedCardId = null;
                hideFeedback('r1-feedback');
                audio.playClick();
                renderRec1StepA();
            });
        }

        const checkBtn = $id('btn-r1-checkA');
        if (checkBtn) {
            checkBtn.addEventListener('click', () => {
                if (r1.stepADone) return;
                let allOk = true;
                ['data', 'info', 'know'].forEach(t => {
                    const card = R1_CARDS.find(c => c.id === r1.placed[t]);
                    const ok = card && card.tier === t;
                    if (!ok) allOk = false;
                    const slotEl = document.querySelector(`#r1-slots .tier-slot[data-tier="${t}"]`);
                    if (slotEl) slotEl.classList.add(ok ? 'ok' : 'ng');
                });

                if (allOk) {
                    r1.stepADone = true;
                    audio.playSuccess();
                    flashStamp('ピラミッドOK');
                    showFeedback('r1-feedback', '✅ <strong>完璧！</strong> 個別の数値事実＝<strong>データ</strong>、意味付けされた判断材料＝<strong>情報</strong>、課題解決へ体系化＝<strong>知識</strong>！続いて STEP 2/2「Society 5.0」へ！', true);
                    setTimeout(() => startRec1StepB(), 350);
                } else {
                    audio.playWrong();
                    showFeedback('r1-feedback', '❌ 赤い枠のカードが逆になってるペン！単なる数値の羅列が「データ」、意味がつくと「情報」、法則として体系化すると「知識」だペン！', false);
                }
            });
        }

        renderRec1StepA();
    }

    function startRec1StepB() {
        setText('r1-sub-badge', 'STEP 2/2：Society 5.0 ＆ ビッグデータ');
        setText('r1-line', 'ナイス構成だペン！最後は情報社会の次に目指す「人間中心の新しい社会」をタイムラインに入れて収録①を締めるペン！');
        const areaA = $id('r1-stepA-area');
        const areaB = $id('r1-stepB-area');
        if (areaA) areaA.style.display = 'none';
        if (areaB) areaB.style.display = 'block';
        hideFeedback('r1-feedback');

        setHtml('r1-qB-prompt', '📝 <strong>タイムライン空欄【 ？？？ 】：</strong>狩猟→農耕→工業→情報社会に続き、高度ICTとビッグデータ解析で経済発展と社会的課題の解決を両立する人間中心の新しい社会を何という？（教科書 p.5）');
        const optsEl = $id('r1-qB-opts');
        if (!optsEl) return;
        optsEl.innerHTML = '';

        const opts = shuffleArray([
            { text: 'Society 5.0（ソサエティ5.0）', ok: true },
            { text: 'アナログ3.0（手書きと紙中心の社会）', ok: false },
            { text: 'デジタルデバイド（情報格差のこと）', ok: false }
        ]);

        opts.forEach(o => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'choice-btn';
            b.textContent = o.text;
            b.addEventListener('click', () => {
                if (r1.stepBDone) return;
                if (o.ok) {
                    r1.stepBDone = true;
                    audio.playSuccess();
                    b.classList.add('correct');
                    optsEl.querySelectorAll('button').forEach(x => { x.disabled = true; });
                    setText('r1-soc-slot', 'Society 5.0');
                    flashStamp('収録①完了');
                    showFeedback('r1-feedback', '✅ <strong>収録① 完了！</strong> 狩猟(1.0)→農耕(2.0)→工業(3.0)→情報(4.0)→<strong>Society 5.0</strong>！次は AI・IoT・VR/AR/MR 特集へ！', true);
                    state.completed.rec1 = true;
                    state.unlocked.rec2 = true;
                    updateStepper();
                    const nr = $id('r1-next-row');
                    if (nr) nr.style.display = 'flex';
                } else {
                    audio.playWrong();
                    b.classList.add('wrong');
                    b.disabled = true;
                    showFeedback('r1-feedback', '❌ 4.0（情報社会）の次に提唱されている第5の社会の名前を思い出そう！（虎の巻もヒントになるよ）', false);
                }
            });
            optsEl.appendChild(b);
        });
    }

    /* ========================================================================
       収録②：AI・IoT・VR/AR/MR・DX 解決ラボ（教科書 p.6〜7）
       ======================================================================== */
    const R2_MISSIONS = [
        {
            id: 'm1',
            title: 'VTR①：家電や道路センサの自動連携',
            desc: 'エアコン・自動販売機・道路のセンサなどあらゆる「モノ」がインターネットに接続し、収集したビッグデータをAI解析して最適制御する仕組み。',
            ans: 'IoT'
        },
        {
            id: 'm2',
            title: 'VTR②：ゴーグルで仮想世界へ完全没入',
            desc: '専用ゴーグルを装着すると、目の前がすべてコンピュータで作られた仮想の宇宙空間になり、現実とは切り離された仮想世界で体験できる技術。',
            ans: 'VR'
        },
        {
            id: 'm3',
            title: 'VTR③：スマホ画面で現実の部屋に服や家具を重ねる',
            desc: 'スマホのカメラで映した現実の自分の姿や部屋に、服の試着画像やGPSの位置案内情報を「重ねて付加」し現実を拡張する技術。',
            ans: 'AR'
        },
        {
            id: 'm4',
            title: 'VTR④：建設現場に3D設計図を融合して直接操作',
            desc: '現実の建設現場に完成後の構造物の3D仮想モデルをリアルタイムに「融合」させ、回り込んで見たり手で操作したりして工事を支援する技術。',
            ans: 'MR'
        }
    ];
    const TECH_TAGS = ['IoT', 'VR', 'AR', 'MR'];

    const r2 = {
        picks: { m1: '', m2: '', m3: '', m4: '' },
        stepADone: false,
        stepBDone: false
    };

    function renderRec2Missions() {
        const wrap = $id('r2-missions');
        if (!wrap) return;
        wrap.innerHTML = '';

        R2_MISSIONS.forEach(m => {
            const card = document.createElement('div');
            card.className = 'tech-card';
            card.dataset.mid = m.id;
            card.innerHTML = `
                <div class="tech-case-title">${m.title}</div>
                <p class="tech-case-desc">${m.desc}</p>
                <div class="tech-tag-row"></div>
            `;
            const row = card.querySelector('.tech-tag-row');
            TECH_TAGS.forEach(tag => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `tag-pick-btn ${r2.picks[m.id] === tag ? 'active' : ''}`;
                btn.textContent = tag;
                btn.disabled = r2.stepADone;
                btn.addEventListener('click', () => {
                    if (r2.stepADone) return;
                    r2.picks[m.id] = tag;
                    audio.playClick();
                    card.classList.remove('ok', 'ng');
                    row.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
                });
                row.appendChild(btn);
            });
            wrap.appendChild(card);
        });
    }

    function initRec2() {
        renderRec2Missions();
        const chkBtn = $id('btn-r2-check');
        if (chkBtn) {
            chkBtn.addEventListener('click', () => {
                if (r2.stepADone) return;
                const missing = R2_MISSIONS.some(m => !r2.picks[m.id]);
                if (missing) {
                    audio.playWrong();
                    showFeedback('r2-feedback', '❌ 4つすべてのVTRに技術タグ（IoT / VR / AR / MR）を選んでからチェックしよう！', false);
                    return;
                }
                let okCount = 0;
                R2_MISSIONS.forEach(m => {
                    const card = document.querySelector(`#r2-missions .tech-card[data-mid="${m.id}"]`);
                    const ok = r2.picks[m.id] === m.ans;
                    if (ok) okCount++;
                    if (card) {
                        card.classList.toggle('ok', ok);
                        card.classList.toggle('ng', !ok);
                    }
                });

                if (okCount === R2_MISSIONS.length) {
                    r2.stepADone = true;
                    chkBtn.disabled = true;
                    chkBtn.classList.remove('pulse-cta');
                    audio.playSuccess();
                    setText('r2-sub-badge', 'STEP 2/2：生成AIとDXの注意点');
                    showFeedback('r2-feedback', '✅ <strong>4大テック全問正解！</strong> VR（完全仮想）・AR（現実に情報付加）・MR（現実と仮想の融合操作）・IoT（モノのネット接続）を完璧に区別できたペン！仕上げに生成AI＆DXの確認クイズへ！', true);
                    renderRec2Quiz();
                } else {
                    audio.playWrong();
                    showFeedback('r2-feedback', `❌ ${okCount} / 4 件正解！赤いカードを見直そう（AR＝現実に情報付加、MR＝現実と仮想の融合・操作、VR＝完全仮想空間だペン！）。`, false);
                }
            });
        }
    }

    function renderRec2Quiz() {
        const qw = $id('r2-quiz-wrap');
        const optsEl = $id('r2-quiz-opts');
        if (!qw || !optsEl) return;
        qw.style.display = 'block';
        optsEl.innerHTML = '';

        setHtml('r2-quiz-prompt', '📝 <strong>放送前チェック（教科書 p.6〜7）：</strong>「生成AI」の活用と「DX（デジタル・トランスフォーメーション）」についての正しい説明はどれ？');
        const opts = shuffleArray([
            { text: '生成AIは権利侵害に配慮し、DXはビジネスや生活自体を変革する', ok: true },
            { text: '生成AIの出力は著作権の制約がなく、確認せずにそのまま放送してよい', ok: false },
            { text: 'DXとは紙の資料をPDFへ保存して保管する作業だけを指す言葉である', ok: false }
        ]);

        opts.forEach(o => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'choice-btn';
            b.textContent = o.text;
            b.addEventListener('click', () => {
                if (r2.stepBDone) return;
                if (o.ok) {
                    r2.stepBDone = true;
                    audio.playSuccess();
                    b.classList.add('correct');
                    optsEl.querySelectorAll('button').forEach(x => { x.disabled = true; });
                    flashStamp('収録②完了');
                    showFeedback('r2-feedback', '✅ <strong>収録② 完了！</strong> 生成AIの人権・著作権配慮と、DX（単なるデジタル化を超えた変革）を完全把握！次はボクバナナのSNS失言拡散実験だペン！', true);
                    state.completed.rec2 = true;
                    state.unlocked.rec3 = true;
                    updateStepper();
                    const nr = $id('r2-next-row');
                    if (nr) nr.style.display = 'flex';
                } else {
                    audio.playWrong();
                    b.classList.add('wrong');
                    b.disabled = true;
                    showFeedback('r2-feedback', '❌ 生成AIでも著作権・プライバシー侵害のリスクがあり、DXはビジネスモデル全体の変革を指すペン！', false);
                }
            });
            optsEl.appendChild(b);
        });
    }

    /* ========================================================================
       収録③：SNS失言拡散シミュレータ（残存性・複製性・伝播性：教科書 p.8〜9）
       ======================================================================== */
    const r3 = {
        phase: 'idle', // 'idle' | 'posted' | 'deleted'
        nodes: [],
        reach: 0,
        copies: 0,
        quizUnlocked: false,
        qIdx: 0,
        done: false
    };

    const R3_QUIZZES = [
        {
            prompt: '📝 <strong>炎上検証 Q1/2（2025共テ型・教科書 p.8〜9）：</strong>ボクバナナが慌てて「元の投稿を削除」したのに、ネット上から失言が消えなかった理由を「情報の3特性」で正しく説明しているのは？',
            opts: [
                { text: '伝播性・複製性で端末へ保存され、残存性により消えにくいため', ok: true },
                { text: '元の投稿を削除しても通信の遅延が数時間ほど発生しているため', ok: false },
                { text: 'デジタル情報は物理的な物と同様に相手へ渡すと手元から消えるため', ok: false }
            ],
            okMsg: '✅ <strong>大正解！</strong> 伝播性×複製性で一瞬でコピーされ、<strong>残存性</strong>により元の投稿を消してもネット上に残り続けます！'
        },
        {
            prompt: '📝 <strong>炎上検証 Q2/2（教科書 p.9〜10）：</strong>「同じ晴れ予報でも、旅行客は大喜びだが農家にはあまり関係ない」というように、受け取る人によって情報の価値や評価が異なる性質を何という？',
            opts: [
                { text: '情報の個別性（受け手により価値が変わる）', ok: true },
                { text: '情報の残存性（一度生じた情報が消えにくい）', ok: false },
                { text: '情報の匿名性（発信元が絶対に特定されない）', ok: false }
            ],
            okMsg: '✅ <strong>収録③ 完了！</strong> 3大特性（残存・複製・伝播）＋個別性・目的性＋「ネットは完全匿名ではない（特定可能）」を完全掌握！次はフィルターバブル実験へ！'
        }
    ];

    function buildRec3Nodes() {
        const list = [{ x: 330, y: 125, isOrig: true, isCopy: false, active: false, parent: -1 }];
        const rings = [
            { count: 8, rx: 105, ry: 55 },
            { count: 16, rx: 205, ry: 86 },
            { count: 22, rx: 292, ry: 108 }
        ];
        rings.forEach((ring, rIdx) => {
            for (let i = 0; i < ring.count; i++) {
                const ang = (Math.PI * 2 * i) / ring.count + rIdx * 0.28;
                const x = 330 + Math.cos(ang) * ring.rx;
                const y = 125 + Math.sin(ang) * ring.ry;
                const parent = rIdx === 0 ? 0 : (1 + (i % rings[rIdx - 1].count));
                const isCopy = (i % 2 === 0) || rIdx === 0; // 約半分以上がスクショ保存（複製性）
                list.push({ x, y, isOrig: false, isCopy, active: false, parent });
            }
        });
        r3.nodes = list;
    }

    function drawRec3Network() {
        const canvas = $id('canvas-r3-net');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const W = canvas.width, H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, W, H);

        // 微妙なグリッド
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 30) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (let y = 0; y < H; y += 30) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }

        // 拡散エッジ
        r3.nodes.forEach((n, idx) => {
            if (idx === 0 || !n.active) return;
            const p = r3.nodes[n.parent];
            if (!p) return;
            ctx.strokeStyle = r3.phase === 'deleted'
                ? (n.isCopy ? 'rgba(248, 113, 113, 0.45)' : 'rgba(148, 163, 184, 0.18)')
                : 'rgba(244, 114, 182, 0.55)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
        });

        // 周囲ノード
        r3.nodes.forEach((n, idx) => {
            if (idx === 0) return;
            if (!n.active) {
                ctx.beginPath();
                ctx.arc(n.x, n.y, 4.5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(148, 163, 184, 0.32)';
                ctx.fill();
                return;
            }
            const survive = n.isCopy;
            ctx.beginPath();
            ctx.arc(n.x, n.y, survive ? 7.5 : 5.5, 0, Math.PI * 2);
            if (r3.phase === 'deleted') {
                ctx.fillStyle = survive ? '#ef4444' : '#475569';
            } else {
                ctx.fillStyle = survive ? '#f43f5e' : '#38bdf8';
            }
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });

        // 中心：元投稿ノード
        const orig = r3.nodes[0];
        if (orig) {
            ctx.beginPath();
            ctx.arc(orig.x, orig.y, 18, 0, Math.PI * 2);
            ctx.fillStyle = r3.phase === 'deleted' ? '#475569' : (r3.phase === 'posted' ? '#facc15' : '#334155');
            ctx.fill();
            ctx.strokeStyle = r3.phase === 'deleted' ? '#94a3b8' : '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.fillStyle = r3.phase === 'posted' ? '#111827' : '#fff';
            ctx.font = 'bold 11px "M PLUS Rounded 1c", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(r3.phase === 'deleted' ? '削除済' : (r3.phase === 'posted' ? '元投稿' : '待機'), orig.x, orig.y + 4);
        }

        // 下部ステータスバー
        ctx.fillStyle = r3.phase === 'deleted' ? '#fca5a5' : '#e2e8f0';
        ctx.font = 'bold 12px "M PLUS Rounded 1c", sans-serif';
        ctx.textAlign = 'center';
        const msg = r3.phase === 'idle'
            ? '「① 失言をSNSに投稿する」を押して拡散を観察しよう！'
            : (r3.phase === 'posted'
                ? '🔥 拡散中！リポスト（伝播性）＆他人のスクショ保存（複製性）が爆発！'
                : '🚨 元の投稿を削除しても、赤いノード（他人のスクショ・魚拓）は残存性で消えない！');
        ctx.fillText(msg, W / 2, H - 10);
    }

    function renderRec3Quiz() {
        const q = R3_QUIZZES[r3.qIdx];
        if (!q) return;
        setHtml('r3-quiz-prompt', q.prompt);
        const wrap = $id('r3-quiz-opts');
        if (!wrap) return;
        wrap.innerHTML = '';

        shuffleArray(q.opts).forEach(o => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'choice-btn';
            b.textContent = o.text;
            b.addEventListener('click', () => {
                if (o.ok) {
                    audio.playSuccess();
                    b.classList.add('correct');
                    wrap.querySelectorAll('button').forEach(x => { x.disabled = true; });
                    showFeedback('r3-feedback', q.okMsg, true);
                    r3.qIdx++;
                    if (r3.qIdx < R3_QUIZZES.length) {
                        const nxt = document.createElement('button');
                        nxt.type = 'button';
                        nxt.className = 'btn-cyan';
                        nxt.style.marginTop = '8px';
                        nxt.textContent = '検証 Q2/2（個別性・目的性）へ →';
                        nxt.addEventListener('click', () => {
                            audio.playClick();
                            hideFeedback('r3-feedback');
                            renderRec3Quiz();
                        });
                        wrap.appendChild(nxt);
                    } else {
                        r3.done = true;
                        flashStamp('残存性立証');
                        state.completed.rec3 = true;
                        state.unlocked.rec4 = true;
                        updateStepper();
                        const nr = $id('r3-next-row');
                        if (nr) nr.style.display = 'flex';
                    }
                } else {
                    audio.playWrong();
                    b.classList.add('wrong');
                    b.disabled = true;
                    showFeedback('r3-feedback', '❌ 上の赤いノード群（元投稿を削除しても残ったスクショ）と教科書 p.8〜9 の用語を確認しよう！', false);
                }
            });
            wrap.appendChild(b);
        });
    }

    function initRec3() {
        buildRec3Nodes();
        const postBtn = $id('btn-r3-post');
        const delBtn = $id('btn-r3-delete');
        const resetBtn = $id('btn-r3-reset');

        if (postBtn) {
            postBtn.addEventListener('click', () => {
                r3.phase = 'posted';
                r3.nodes.forEach(n => { n.active = true; });
                const copyCount = r3.nodes.filter((n, i) => i > 0 && n.isCopy).length;
                r3.reach = 148;
                r3.copies = copyCount;
                audio.playAlarm();

                postBtn.disabled = true;
                postBtn.classList.remove('pulse-cta');
                if (delBtn) {
                    delBtn.disabled = false;
                    delBtn.classList.add('pulse-cta');
                }
                setText('r3-orig-state', '🔥 公開中');
                setText('r3-reach', `${r3.reach} 人`);
                setText('r3-copies', `${r3.copies} 枚`);
                setText('r3-remain', `${r3.copies} 枚`);
                setText('r3-line', 'ぎゃっ！1秒で148人に拡散＆スクショされまくったバナナ！！急いで「元の投稿を削除」するバナナ！！');
                drawRec3Network();
            });
        }

        if (delBtn) {
            delBtn.addEventListener('click', () => {
                if (r3.phase !== 'posted') return;
                r3.phase = 'deleted';
                audio.playAlarm();
                delBtn.disabled = true;
                delBtn.classList.remove('pulse-cta');

                setText('r3-orig-state', '🗑️ 削除済み');
                setText('r3-remain', `${r3.copies} 枚 残存!`);

                const talk = $id('r3-talk');
                if (talk) talk.className = 'talk-strip';
                const av = $id('r3-avatar');
                if (av) av.src = './avatar_penguin.svg';
                setText('r3-speaker', '🐧 チルペンギンAD');
                setText('r3-line', `見たかバナナ！元投稿を消しても、他人のスマホに保存された ${r3.copies}枚のスクショは1枚も消えない（残存性）ペン！`);
                setText('r3-sub-badge', 'STEP 2/2：情報の特性 検証クイズ');
                drawRec3Network();

                if (!r3.quizUnlocked) {
                    r3.quizUnlocked = true;
                    const qw = $id('r3-quiz-wrap');
                    if (qw) qw.style.display = 'block';
                    renderRec3Quiz();
                }
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                r3.phase = 'idle';
                r3.nodes.forEach(n => { n.active = false; });
                r3.reach = 0;
                r3.copies = 0;
                if (postBtn) {
                    postBtn.disabled = false;
                    if (!r3.quizUnlocked) postBtn.classList.add('pulse-cta');
                }
                if (delBtn) {
                    delBtn.disabled = true;
                    delBtn.classList.remove('pulse-cta');
                }
                setText('r3-orig-state', '未投稿');
                setText('r3-reach', '0 人');
                setText('r3-copies', '0 枚');
                setText('r3-remain', '0 枚');
                drawRec3Network();
            });
        }

        drawRec3Network();
    }

    /* ========================================================================
       収録④：フィルターバブル＆エコーチェンバー・デマ・健康・デジタルデバイド（p.10〜11）
       ======================================================================== */
    const INITIAL_POSTS = [
        { id: 'p1', user: '@banana_king', side: 'banana', body: '🍌 バナナこそ最強の完全栄養食！他のフルーツは全部時代遅れ！' },
        { id: 'p2', user: '@tuna_critic', side: 'other',  body: '🐟 いや、タンパク質や栄養バランスなら魚や野菜も大事では？' },
        { id: 'p3', user: '@banana_fan99', side: 'banana', body: '🍌 朝昼晩バナナだけでテスト100点取れた！（個人の感想）' },
        { id: 'p4', user: '@data_check',  side: 'other',  body: '📊 【公式栄養データ】偏食は栄養不足の原因になるという公的調査あり。' },
        { id: 'p5', user: '@banana_love', side: 'banana', body: '🍌 ぼくの周り全員バナナ推し！世の中の99%はバナナ派に決まってる！' },
        { id: 'p6', user: '@veggie_dr',   side: 'other',  body: '🥬 特定の食品だけを極端に推す投稿は一次情報（公的機関）で確認しよう。' }
    ];

    const ECHO_POSTS = [
        { id: 'e1', user: '@echo_bot1', side: 'echo', body: '🫧【おすすめ急上昇】まさにその通り！バナナ派の意見こそ絶対の真実！' },
        { id: 'e2', user: '@echo_bot2', side: 'echo', body: '🫧【賛同リプライ】100%同感！反対意見なんてこの世に存在しないね！' },
        { id: 'e3', user: '@echo_bot3', side: 'echo', body: '🫧【あなたへのおすすめ】バナナ最強説を支持する人だけが集まる部屋✨' }
    ];

    const r4 = {
        likedIds: new Set(),
        q1Done: false,
        q2Idx: 0,
        done: false
    };

    const R4_STEPB_QUIZZES = [
        {
            prompt: '📝 <strong>鑑定 Q1/2（2024進研模試 ＆ 教科書 p.11）：</strong>災害時のフェイクニュースを見極める姿勢と、「テクノストレス」の説明として正しい組み合わせはどれ？',
            opts: [
                { text: '公的機関の一次情報を含め比較する ／ テクノ不安症とテクノ依存症', ok: true },
                { text: 'SNSで拡散された二次情報だけを信じる ／ 肩こりと眼精疲労の総称', ok: false },
                { text: 'スマホ利用時間を減らすとイライラしても正常で依存の兆候には当たらない', ok: false }
            ],
            okMsg: '✅ <strong>大正解！</strong> デマ対策は<strong>一次情報＆複数比較</strong>！テクノストレスは「適応できない<strong>テクノ不安症</strong>」と「のめり込む<strong>テクノ依存症</strong>」の2つを押さえよう！'
        },
        {
            prompt: '📝 <strong>鑑定 Q2/2（2026年 共通テスト本試験 p.10 翻案）：</strong>役所の住民証明を「個人保有のPCからインターネットで電子請求できるシステム」へ改良した。この改良と「デジタルデバイド（情報格差）」の関係として正しいものはどれ？',
            opts: [
                { text: 'PCや操作スキルを持たない人が使えず、情報格差は解消されない', ok: true },
                { text: '個人保有のPCを使う仕組みにすれば、誰でも利用でき情報格差は解消される', ok: false },
                { text: 'デジタルデバイドとはSNSで複数アカウントを使い分ける現象である', ok: false }
            ],
            okMsg: '🏆 <strong>収録④ 完全論破！</strong> 2026本試験の超絶妙な引っかけ！PC必須システムは便利でも「持たない層」が残るため<strong>デジタルデバイドは解消されない</strong>！いよいよ最終・昇進試験8問へ！'
        }
    ];

    function renderRec4Feed() {
        const feed = $id('r4-feed');
        if (!feed) return;
        const cnt = r4.likedIds.size;
        const pct = Math.min(100, Math.round((cnt / 3) * 100));

        const fill = $id('r4-bubble-fill');
        if (fill) fill.style.width = `${pct}%`;

        const labels = [
            '0%（多様な意見が見える状態）',
            '33%（アルゴリズムが好みの偏りを学習中…）',
            '66%（反対意見が排除され始めた！フィルターバブル発生！）',
            '100%（🫧 泡に完全包囲＆賛同だけ反響するエコーチェンバー状態！）'
        ];
        setText('r4-bubble-pct', labels[Math.min(3, cnt)]);
        feed.classList.toggle('in-bubble', cnt >= 3);

        feed.innerHTML = '';
        let otherHiddenCount = 0;

        INITIAL_POSTS.forEach(p => {
            const isOther = p.side === 'other';
            const hidden = isOther && otherHiddenCount < cnt;
            if (isOther) otherHiddenCount++;

            if (hidden) {
                const echoP = ECHO_POSTS[otherHiddenCount - 1];
                const card = document.createElement('div');
                card.className = 'sns-post echo-post';
                card.innerHTML = `
                    <div class="sns-post-head"><span>${echoP.user}</span><span>🫧 アルゴリズム優先配信</span></div>
                    <p class="sns-post-body">${echoP.body}</p>
                    <div style="font-size:0.72rem; color:#9d174d; font-weight:800;">※反対・中立意見はフィルターで非表示化されました</div>
                `;
                feed.appendChild(card);
                return;
            }

            const liked = r4.likedIds.has(p.id);
            const card = document.createElement('div');
            card.className = 'sns-post';
            card.innerHTML = `
                <div class="sns-post-head"><span>${p.user}</span><span>${p.side === 'banana' ? '🍌 バナナ派' : '🔎 別視点・データ'}</span></div>
                <p class="sns-post-body">${p.body}</p>
            `;
            if (p.side === 'banana') {
                const lb = document.createElement('button');
                lb.type = 'button';
                lb.className = `btn-like ${liked ? 'liked' : ''}`;
                lb.textContent = liked ? '❤️ いいね済！' : '♡ いいねを押す';
                lb.disabled = liked;
                lb.addEventListener('click', () => {
                    r4.likedIds.add(p.id);
                    audio.playPop();
                    renderRec4Feed();
                    if (r4.likedIds.size >= 3) {
                        audio.playAlarm();
                        setText('r4-line', 'うわっ！反対意見も公式データも全部消えて、賛同の声だけ反響する「フィルターバブル＆エコーチェンバー」に閉じ込められたペン！脱出策を選ぶペン！');
                        renderRec4Q1();
                    }
                });
                card.appendChild(lb);
            }
            feed.appendChild(card);
        });
    }

    function renderRec4Q1() {
        const qw = $id('r4-q1-wrap');
        const optsEl = $id('r4-q1-opts');
        if (!qw || !optsEl || optsEl.children.length > 0) return;
        qw.style.display = 'block';

        setHtml('r4-q1-prompt', '📝 <strong>バブル脱出テスト（2024進研模試 問1c型）：</strong>フィルターバブルやエコーチェンバーに陥らないための対策として最も適切な行動は？');
        const opts = shuffleArray([
            { text: '異なる立場の記事にも意識的に触れ、多角的に確認する', ok: true },
            { text: '同じ意見の人だけをフォローし、自動のおすすめ配信にすべて任せる', ok: false },
            { text: '一次情報は見ずに、誰かが短く要約した二次情報だけを読むようにする', ok: false }
        ]);

        opts.forEach(o => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'choice-btn';
            b.textContent = o.text;
            b.addEventListener('click', () => {
                if (r4.q1Done) return;
                if (o.ok) {
                    r4.q1Done = true;
                    audio.playSuccess();
                    b.classList.add('correct');
                    optsEl.querySelectorAll('button').forEach(x => { x.disabled = true; });
                    showFeedback('r4-feedback', '✅ <strong>泡をブチ破った！</strong> 意識的に「異なる意見」にも触れ、自分の確証バイアスに気付くことが大切！続いて STEP 2/2（一次情報・健康・2026本試デジタルデバイド）へ！', true);
                    const nxt = document.createElement('button');
                    nxt.type = 'button';
                    nxt.className = 'btn-cyan pulse-cta';
                    nxt.style.marginTop = '8px';
                    nxt.textContent = '🔎 STEP 2/2（一次情報・健康・デジタルデバイド）へ →';
                    nxt.addEventListener('click', () => {
                        audio.playClick();
                        setText('r4-sub-badge', 'STEP 2/2：フェイク・健康・デジタルデバイド');
                        const sA = $id('r4-stepA-area');
                        const sB = $id('r4-stepB-area');
                        if (sA) sA.style.display = 'none';
                        if (sB) sB.style.display = 'block';
                        hideFeedback('r4-feedback');
                        renderRec4StepB();
                    });
                    optsEl.appendChild(nxt);
                } else {
                    audio.playWrong();
                    b.classList.add('wrong');
                    b.disabled = true;
                    showFeedback('r4-feedback', '❌ それだとますます「情報の泡」が厚くなってしまうペン！異なる視点を取り入れる選択を探そう！', false);
                }
            });
            optsEl.appendChild(b);
        });
    }

    function renderRec4StepB() {
        const q = R4_STEPB_QUIZZES[r4.q2Idx];
        if (!q) return;
        setHtml('r4-q2-prompt', q.prompt);
        const optsEl = $id('r4-q2-opts');
        if (!optsEl) return;
        optsEl.innerHTML = '';

        shuffleArray(q.opts).forEach(o => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'choice-btn';
            b.textContent = o.text;
            b.addEventListener('click', () => {
                if (o.ok) {
                    audio.playSuccess();
                    b.classList.add('correct');
                    optsEl.querySelectorAll('button').forEach(x => { x.disabled = true; });
                    showFeedback('r4-feedback', q.okMsg, true);
                    r4.q2Idx++;
                    if (r4.q2Idx < R4_STEPB_QUIZZES.length) {
                        const nxt = document.createElement('button');
                        nxt.type = 'button';
                        nxt.className = 'btn-cyan';
                        nxt.style.marginTop = '8px';
                        nxt.textContent = '鑑定 Q2/2（2026本試型デジタルデバイド）へ →';
                        nxt.addEventListener('click', () => {
                            audio.playClick();
                            hideFeedback('r4-feedback');
                            renderRec4StepB();
                        });
                        optsEl.appendChild(nxt);
                    } else {
                        r4.done = true;
                        flashStamp('全泡粉砕!');
                        state.completed.rec4 = true;
                        state.unlocked.rec5 = true;
                        updateStepper();
                        const nr = $id('r4-next-row');
                        if (nr) nr.style.display = 'flex';
                    }
                } else {
                    audio.playWrong();
                    b.classList.add('wrong');
                    b.disabled = true;
                    showFeedback('r4-feedback', '❌ 一次情報の大切さと、PCを持たない人の視点（デジタルデバイド）を思い出して再挑戦しよう！', false);
                }
            });
            optsEl.appendChild(b);
        });
    }

    function initRec4() {
        renderRec4Feed();
    }

    /* ========================================================================
       収録⑤：共通テスト実戦・チーフD 昇進試験（全8問・均等分散シャッフル＋誤答再特訓）
       ======================================================================== */
    const EXAM_QUESTIONS = [
        {
            tag: 'データ・情報・知識（教科書 p.4）',
            text: '「データ」「情報」「知識」の関係と具体例の組み合わせとして、最も適切なものはどれか。',
            opts: [
                'データ＝「7:00, 5℃」／ 情報＝「7時の気温は5℃」／ 知識＝「晴れた朝は寒い」',
                'データ＝「晴れた朝は寒い」／ 情報＝「7:00, 5℃」／ 知識＝「7時の気温は5℃」',
                'データ＝「7時の気温は5℃」／ 情報＝「晴れた朝は寒い」／ 知識＝「7:00, 5℃」',
                'データ・情報・知識はいずれも未整理の数値を指す同義語であり、区別して使い分けない'
            ],
            ans: 0,
            exp: '観測された個々の事実が「データ」、意味付けされた判断材料が「情報」、課題解決へ体系化されたものが「知識」です！'
        },
        {
            tag: 'Society 5.0 ＆ ビッグデータ（教科書 p.4〜5）',
            text: '人類の社会の発展と「Society 5.0」「ビッグデータ」についての記述として、最も適切なものはどれか。',
            opts: [
                '高度ICTで経済発展と社会課題の解決を両立する社会を Society 5.0 という。',
                '18世紀の蒸気機関による大量生産で発展した工業社会を Society 5.0 という。',
                'ビッグデータとは、紙のノートに手書きでまとめられた静的な表だけを指す言葉である。',
                'Society 5.0 ではAIやIoTなどのICTを廃止し、すべての作業を人力へ戻すことを目指す。'
            ],
            ans: 0,
            exp: 'Society 5.0 は情報社会（4.0）に続く人間中心の新しい社会で、IoT等でリアルタイムに集まる多様なビッグデータをAI解析して社会課題を解決します！'
        },
        {
            tag: 'AI・IoT・VR/AR/MR（教科書 p.6〜7）',
            text: 'スマホカメラで映した現実の部屋に家具の3D画像を「重ねて付加」する技術と、家電やセンサなどのモノがネット接続して相互通信する環境の組み合わせとして正しいものはどれか。',
            opts: [
                'AR（拡張現実） と IoT（モノのインターネット）',
                'VR（仮想現実） と デジタルデバイド（情報格差）',
                'MR（複合現実） と テクノ不安症（ICTへの不安）',
                'SNS（交流サイト） と 残存性（消えにくい性質）'
            ],
            ans: 0,
            exp: '現実空間に情報を重ねて付加するのが AR（拡張現実）、あらゆるモノがネット接続する環境が IoT です！（VRは完全仮想空間、MRは現実と仮想の融合操作）'
        },
        {
            tag: '情報の3特性（2025共テ型・教科書 p.8〜9）',
            text: 'SNSにうっかり不適切な写真を投稿してしまい、数分後に慌てて元の投稿を削除したにもかかわらず、その後もネット上で画像が出回り続けた。この現象に関係する「情報の3特性」の正しい組み合わせはどれか。',
            opts: [
                '残存性・複製性・伝播性の3特性',
                '個別性・匿名性・消滅性の3特性',
                '可逆性・圧縮性・限定性の3特性',
                '残存性のみが関係し複製性や伝播性は無関係'
            ],
            ans: 0,
            exp: '伝播性×複製性によって短時間で多くの端末へスクリーンショット等がコピーされ、残存性により元の投稿を消しても完全に消し去ることは極めて困難です！'
        },
        {
            tag: 'SNS炎上と匿名性の誤解（教科書 p.9〜10）',
            text: 'SNSなどの不特定多数が閲覧できるコミュニケーションの注意点として、最も適切な記述はどれか。',
            opts: [
                'ネットは完全な匿名ではなく、誹謗中傷は発信元が特定され処罰され得る。',
                'ハンドルネームを使えば発信元は特定されず、法的責任は一切問われない。',
                '他人の誹謗中傷の投稿をリポスト拡散しただけなら、一切責任は生じない。',
                '情報の受け取り方は全員まったく同じなので、短文でも誤解は生じない。'
            ],
            ans: 0,
            exp: 'ネットの匿名性は絶対ではなく技術的に発信元を特定可能です。また情報の「個別性」により短文は意図と違う解釈を招きやすく、誹謗中傷の拡散も厳禁です！'
        },
        {
            tag: 'フィルターバブル ＆ エコーチェンバー（2024進研模試 問1型）',
            text: 'SNSや検索エンジンのアルゴリズムにより、自分の興味や考えに合う情報ばかりが届いて反対意見が排除される状態と、似た意見ばかりが反響して特定の主張が増幅・過信される現象の名称、およびその対策として正しい組み合わせはどれか。',
            opts: [
                'フィルターバブル ／ エコーチェンバー ／ 異なる意見にも意識的に触れる',
                'デジタルデバイド ／ テクノ不安症 ／ 検索履歴による自動配信だけに任せる',
                'フィルターバブル ／ エコーチェンバー ／ 同じ意見の人だけをフォローし反対派を遮断する',
                'ビッグデータ ／ Society 5.0 ／ 一次情報を避けてSNSのまとめ記事だけを読む'
            ],
            ans: 0,
            exp: '2024進研模試 問1の超頻出ポイント！反対意見が排除される膜が「フィルターバブル」、賛同が反響増幅する現象が「エコーチェンバー」。対策は意識的に多様な意見に触れること！'
        },
        {
            tag: '一次情報・フェイクニュース・健康（教科書 p.11）',
            text: 'フェイクニュース対策と、情報化が健康に及ぼす影響についての記述として、最も適切なものはどれか。',
            opts: [
                '一次情報を含め複数情報源を比較すべきであり、テクノ不安症や依存症にも注意が必要。',
                '誰かが短く要約した二次情報のほうが一次情報より常に正確なので、元の発表は不要である。',
                'スマホを長時間使い続けて居眠りや遅刻が増えても、使用制限でイライラするなら正常である。',
                'デマやフェイクニュースは悪意がある場合にのみ発生するため、善意の誤認で広まることはない。'
            ],
            ans: 0,
            exp: 'フェイクニュースは悪意だけでなく単なる誤認でも広まります。一次情報＋複数比較が基本！またテクノストレスの2種（不安症・依存症）とネット依存の兆候を押さえよう！'
        },
        {
            tag: 'デジタルデバイド（2026本試 p.10型）＆ シティズンシップ',
            text: '役所の窓口手続きを「個人保有のPCからインターネットで電子申請する方式」へ変更したときの特徴と、情報社会を適切に生きる能力の名称として正しいものはどれか。',
            opts: [
                'PCを持たない人は使えず情報格差は残る ／ デジタル・シティズンシップ',
                '個人PC必須の電子申請にすれば情報格差は完全に解消される ／ フィルターバブル',
                'デジタルデバイドとはAIが自動で画像や文章を作成する技術である ／ ビッグデータ',
                '電子申請システムを導入すれば住民は一度も操作せず自動申請される ／ テクノ依存症'
            ],
            ans: 0,
            exp: '2026年本試験 p.10 の核心！個人PCが必須のシステムは機器やスキルを持たない人が取り残されるため、デジタルデバイドは解消されません。またICTを活用し責任ある市民として参画する力を「デジタル・シティズンシップ」といいます！'
        }
    ];

    const exam = {
        queue: [],
        ansSlots: [],
        pos: 0,
        wrongSet: new Set(),
        correctInRun: 0,
        locked: false
    };

    function startExam(retryOnly = false) {
        exam.queue = retryOnly
            ? Array.from(exam.wrongSet).sort((a, b) => a - b)
            : EXAM_QUESTIONS.map((_, i) => i);
        exam.ansSlots = buildBalancedSlots(exam.queue.length, 4);
        exam.pos = 0;
        exam.correctInRun = 0;
        if (!retryOnly) exam.wrongSet.clear();

        setText('r5-mode-badge', retryOnly ? `🔁 誤答のみ再特訓（${exam.queue.length}問）` : '全8問・通常試験');
        const qA = $id('exam-question-area');
        const sA = $id('exam-summary-area');
        if (qA) qA.style.display = 'block';
        if (sA) sA.style.display = 'none';
        renderExamQ();
    }

    function renderExamQ() {
        const qIdx = exam.queue[exam.pos];
        const q = EXAM_QUESTIONS[qIdx];
        if (!q) return;
        exam.locked = false;

        setText('exam-progress-text', `第 ${exam.pos + 1} 問 / 全 ${exam.queue.length} 問`);
        setText('exam-score-text', `今回正解：${exam.correctInRun} / ${exam.queue.length}`);
        setText('exam-q-tag', `Q${qIdx + 1}：${q.tag}`);
        setText('exam-q-text', q.text);
        hideFeedback('exam-q-feedback');

        const nr = $id('exam-next-row');
        if (nr) nr.style.display = 'none';

        const optsEl = $id('exam-q-opts');
        if (!optsEl) return;
        optsEl.innerHTML = '';

        const targetSlot = exam.ansSlots[exam.pos] ?? Math.floor(Math.random() * q.opts.length);
        const { ordered, ansIdx } = buildBalancedExamOptions(q, targetSlot);

        ordered.forEach((txt, oIdx) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'choice-btn';
            b.textContent = `${oIdx + 1}. ${txt}`;
            b.addEventListener('click', () => {
                if (exam.locked) return;
                exam.locked = true;
                const isOk = oIdx === ansIdx;
                optsEl.querySelectorAll('button').forEach((x, i) => {
                    x.disabled = true;
                    if (i === ansIdx) x.classList.add('correct');
                    else if (i === oIdx && !isOk) x.classList.add('wrong');
                });

                if (isOk) {
                    exam.correctInRun++;
                    exam.wrongSet.delete(qIdx);
                    audio.playSuccess();
                    showFeedback('exam-q-feedback', `✅ <strong>正解！</strong> ${q.exp}`, true);
                } else {
                    exam.wrongSet.add(qIdx);
                    audio.playWrong();
                    showFeedback('exam-q-feedback', `❌ <strong>不正解！</strong> ${q.exp}`, false);
                }

                setText('exam-score-text', `今回正解：${exam.correctInRun} / ${exam.queue.length}`);
                const nxt = $id('btn-exam-next');
                if (nxt) nxt.textContent = exam.pos < exam.queue.length - 1 ? '次の問題へ →' : '採点結果を見る →';
                if (nr) nr.style.display = 'flex';
            });
            optsEl.appendChild(b);
        });
    }

    function finishExamRun() {
        const qA = $id('exam-question-area');
        const sA = $id('exam-summary-area');
        if (qA) qA.style.display = 'none';
        if (sA) sA.style.display = 'block';

        state.completed.rec5 = true;
        updateStepper();

        const remain = exam.wrongSet.size;
        const btns = $id('exam-summary-btns');
        if (!btns) return;
        btns.innerHTML = '';

        if (remain === 0) {
            state.examPerfect = true;
            audio.playFanfare();
            setText('exam-summary-title', '🎉 全8問完全制覇！チーフD 昇進決定！');
            setText('exam-summary-desc', '教科書第1章（p.4〜p.11）の情報社会・AI/XR・残存性・フィルターバブル・デジタルデバイドを完全制覇したペン！');
            const goClear = document.createElement('button');
            goClear.type = 'button';
            goClear.className = 'btn-primary pulse-cta';
            goClear.textContent = '🏆 放送完了レポート＆あいことばを見る →';
            goClear.addEventListener('click', () => openClearScreen());
            btns.appendChild(goClear);
        } else {
            audio.playPop();
            setText('exam-summary-title', `📊 結果：今回 ${exam.correctInRun} / ${exam.queue.length} 問正解（残り要復習 ${remain} 問）`);
            setText('exam-summary-desc', `間違えた ${remain} 問だけを再特訓して満点を目指そう！（このままレポートへ進むこともできます）`);

            const retryBtn = document.createElement('button');
            retryBtn.type = 'button';
            retryBtn.className = 'btn-primary pulse-cta';
            retryBtn.textContent = `🔥 間違えた ${remain} 問だけ再特訓する！`;
            retryBtn.addEventListener('click', () => {
                audio.playClick();
                startExam(true);
            });
            btns.appendChild(retryBtn);

            const skipBtn = document.createElement('button');
            skipBtn.type = 'button';
            skipBtn.className = 'btn-secondary';
            skipBtn.textContent = 'このまま放送完了レポート＆あいことばへ →';
            skipBtn.addEventListener('click', () => openClearScreen());
            btns.appendChild(skipBtn);
        }
    }

    function openClearScreen() {
        showScreen('clear');
        flashStamp('ON AIR 完了!');
        audio.playFanfare();

        if (r3.copies > 0) {
            setText('clear-r3-stat', `元投稿削除後も ${r3.copies} 枚のスクショ残存を実測（残存性・複製性・伝播性）`);
        }
        setText('clear-exam-stat', state.examPerfect
            ? '全8問コンプリート（満点昇進！）'
            : `8問中 ${8 - exam.wrongSet.size} 問クリア`
        );
    }

    /* ===== コピー＆ナビゲーション初期化 ===== */
    function initEvents() {
        const bgmBtn = $id('btn-bgm');
        const seBtn = $id('btn-se');
        if (bgmBtn) bgmBtn.addEventListener('click', () => audio.toggleBgm(bgmBtn, state.currentScreen));
        if (seBtn) seBtn.addEventListener('click', () => audio.toggleSe(seBtn));

        const openTora = () => {
            audio.playPop();
            if (toraModal) toraModal.open();
        };
        const t1 = $id('btn-tora');
        const t2 = $id('btn-title-tora');
        if (t1) t1.addEventListener('click', openTora);
        if (t2) t2.addEventListener('click', openTora);

        const homeBtn = $id('btn-home');
        if (homeBtn) homeBtn.addEventListener('click', () => { audio.playClick(); showScreen('title'); });

        document.querySelectorAll('#studio-stepper .step-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                const key = pill.dataset.step;
                if (!state.unlocked[key]) return;
                audio.playClick();
                showScreen(key);
                if (key === 'rec5') startExam(false);
            });
        });

        const startBtn = $id('btn-start-game');
        if (startBtn) startBtn.addEventListener('click', () => { audio.playPop(); showScreen('rec1'); });

        const to2 = $id('btn-to-rec2');
        if (to2) to2.addEventListener('click', () => { audio.playPop(); showScreen('rec2'); });

        const to3 = $id('btn-to-rec3');
        if (to3) to3.addEventListener('click', () => { audio.playPop(); showScreen('rec3'); });

        const to4 = $id('btn-to-rec4');
        if (to4) to4.addEventListener('click', () => { audio.playPop(); showScreen('rec4'); });

        const to5 = $id('btn-to-rec5');
        if (to5) to5.addEventListener('click', () => { audio.playPop(); showScreen('rec5'); startExam(false); });

        const examNext = $id('btn-exam-next');
        if (examNext) {
            examNext.addEventListener('click', () => {
                audio.playClick();
                exam.pos++;
                if (exam.pos < exam.queue.length) renderExamQ();
                else finishExamRun();
            });
        }

        const replayExam = $id('btn-replay-exam');
        if (replayExam) replayExam.addEventListener('click', () => { audio.playPop(); showScreen('rec5'); startExam(false); });

        const backTitle = $id('btn-back-title');
        if (backTitle) backTitle.addEventListener('click', () => { audio.playClick(); showScreen('title'); });

        const copyBtn = $id('btn-copy-keyword');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                const kw = $id('keyword-val') ? $id('keyword-val').textContent.trim() : '';
                if (!kw) return;
                const onCopied = () => {
                    audio.playSuccess();
                    copyBtn.classList.add('copied');
                    copyBtn.textContent = '✅ コピー完了！';
                    setText('copy-toast', 'あいことばをクリップボードにコピーしました！Google Classroomへ貼り付けてね！');
                    setTimeout(() => {
                        copyBtn.classList.remove('copied');
                        copyBtn.textContent = '📋 コピーする';
                    }, 2200);
                };
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(kw).then(onCopied).catch(() => {
                        fallbackCopy(kw);
                        onCopied();
                    });
                } else {
                    fallbackCopy(kw);
                    onCopied();
                }
            });
        }
    }

    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
    }

    initRec1();
    initRec2();
    initRec3();
    initRec4();
    initEvents();
    updateStepper();
})();

