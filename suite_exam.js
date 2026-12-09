/**
 * バズりペンギンの情報社会テレビ局 — 共通テスト実戦演習＆全マシマシ (suite_exam.js)
 */
(function () {
    if (typeof LegoSuite === 'undefined') return;
    const sfx = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : { playClick() {}, playSuccess() {}, playHarisen() {} };
    let bonusScore = 0;

    const suite = LegoSuite.create({
        appId: 'ch1-media-society',
        appTitle: 'バズりペンギンの情報社会テレビ局',
        unitTitle: '情報の特徴・メディア特性＆Society 5.0',
        shortUnit: '情報社会',
        chapter: 1,
        charName: 'バズりペンギン＆ボクバナナ',
        mascotSrc: './avatar_penguin.svg',
        mascotQuote: 'ネットに一度出た情報は「残存性・複製性・伝播性」で消せないペン！1次情報確認を忘れるなペン！',
        passcode: 'フィルターバブルの泡の中で1次情報を叫ぶペンギン',
        sound: sfx,
        getScore: () => bonusScore,
        addScore: (pts) => { bonusScore += pts; },
        jobLadder: [
            { minScore: 0, title: '時給1,100円 深夜ADペンギン' },
            { minScore: 800, title: 'ファクトチェック係長' },
            { minScore: 1800, title: '情報社会プロデューサー' },
            { minScore: 3000, title: '名誉コタツ報道局長' }
        ],
        epithets: ['デジタルタトゥーを防ぐ報道官', 'フィルターバブルを割る真実のペンギン', 'Society 5.0 の案内人'],
        cramFormulas: [
            { head: '① 情報の3大特性（デジタル）', body: '残存性（消えない）＋ 複製性（劣化せずコピー）＋ 伝播性（一瞬で世界拡散）！' },
            { head: '② 1次情報 vs 2次情報', body: '1次情報＝本人の実体験・公式発表・原論文 ／ 2次情報＝誰かが要約・転載した情報（噂・まとめ）！' },
            { head: '③ SNSの2大認知バイアス', body: 'フィルターバブル＝AI推薦で好みの情報だけの泡に孤立 ／ エコーチェンバー＝似た意見が反響増幅！' },
            { head: '④ Society 5.0 & 情報格差', body: 'サイバー空間とフィジカル空間の高度な融合社会＝Society 5.0 ／ ICT利用格差＝デジタルデバイド！' }
        ],
        diagnoseMistake: (q, txt) => {
            if (txt.includes('エコー') || txt.includes('バブル')) {
                return { id: 'sns_bias', name: 'バブル⇔エコーあべこべ症候群', tip: 'AIアルゴリズムによる隔離＝フィルターバブル、SNS内で似た意見が反響して過激化＝エコーチェンバー！' };
            }
            if (txt.includes('2次情報') || txt.includes('まとめ')) {
                return { id: 'src_mix', name: '1次・2次情報ごっちゃ症候群', tip: '公的機関の原文・直接の実験結果＝1次情報！誰かのSNS転載・まとめ記事＝2次情報！' };
            }
            return { id: 'soc_core', name: '情報社会用語うっかり症候群', tip: '残存性・複製性・伝播性と Society 5.0・デジタルデバイドを表で再確認しよう！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：情報の3特性・1次情報＆情報格差',
                badge: '3特性図解・1次vs2次比較表（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：情報の3大特性', body: '①渡しても消えない＝<b>残存性</b> ②劣化せず増殖＝<b>複製性</b> ③一瞬で拡散＝<b>伝播性</b>！' },
                    { head: 'STEP 2：データ・情報・知識', body: '生の数値＝データ ➔ 意味づけ＝情報 ➔ 体系化し活用＝<b>知識</b>！' },
                    { head: 'STEP 3：1次情報とデバイド', body: '直接得た一次資料＝<b>1次情報</b>。ICTを使いこなせるかによる格差＝<b>デジタルデバイド</b>！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        事実や数値そのものを「データ」、それに意味を与えたものを「情報」、さらに体系化して問題解決に活かせる形にしたものを <span class="ls-blank-chip" id="ls-chip-0">ア</span> という。モノ（物体）と違い、情報には <strong>図1</strong> の3つの大きな特性がある。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">📡 図1：デジタル情報の3大特性 ＆ SNS拡散リスク図</div>
                        <div class="ls-img-figure">
                            <img src="./hero_tv.svg" alt="情報社会テレビ局" class="ls-img-thumb">
                            <div class="ls-fig-grid3" style="margin-top:0;">
                                <div class="ls-fig-sub">
                                    <div class="ls-fig-cap">① ［イ］</div>
                                    <div class="ls-mini-note">相手に渡しても手元に残り、ネットから完全消去困難</div>
                                </div>
                                <div class="ls-fig-sub">
                                    <div class="ls-fig-cap">② ［ウ］</div>
                                    <div class="ls-mini-note">品質劣化なしで大量にコピー・スクショ可能</div>
                                </div>
                                <div class="ls-fig-sub">
                                    <div class="ls-fig-cap">③ ［エ］</div>
                                    <div class="ls-mini-note">SNS等で国境を超え一瞬で世界へ広がる</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>図1</strong>の3特性は、順に <span class="ls-blank-chip" id="ls-chip-1">イ</span> ・ <span class="ls-blank-chip" id="ls-chip-2">ウ</span> ・ <span class="ls-blank-chip" id="ls-chip-3">エ</span> と呼ばれ、不用意な投稿が半永久的に残る現象は「デジタルタトゥー」とも呼ばれる。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🗞️ 表1：情報の信頼性比較（1次情報 vs 2次情報）</div>
                        <table class="ls-table">
                            <thead><tr><th>分類</th><th>具体例</th><th>特徴と注意点</th></tr></thead>
                            <tbody>
                                <tr><td class="hl-blank">［オ］</td><td>気象庁の公式発表・本人の実験データ・原論文</td><td>加工前の元データで信頼性が高い</td></tr>
                                <tr><td>2次情報</td><td>SNSの転載投稿・個人ブログのまとめ記事</td><td>主観や誤訳が混入する恐れあり</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <p class="ls-passage-text">
                        情報の真偽を確かめるには、伝聞やまとめ記事だけでなく <strong>表1</strong> の <span class="ls-blank-chip" id="ls-chip-4">オ</span> に当たることが基本である。また、情報機器を適切に使いこなして情報を判断する能力を <span class="ls-blank-chip" id="ls-chip-5">カ</span> といい、高齢者や地域などの差によってICT活用機会に格差が生じる問題を <span class="ls-blank-chip" id="ls-chip-6">キ</span> という。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：情報を体系化し問題解決に活かせるようにしたもの', opts: ['知識', '記号', '媒体', '信号'], ans: 0, hint: 'データ → 情報 → 〇〇（DIKWピラミッドの3段目）！', exp: '情報を蓄積・体系化して判断や行動に使えるようにしたものが<strong>知識</strong>です。' },
                    { label: 'イ', title: '空欄［イ］：相手に渡しても手元に残り消えにくい情報の特性', opts: ['残存性', '複製性', '伝播性', '揮発性'], ans: 0, hint: '渡しても「残り続ける」性質（デジタルタトゥーの原因）！', exp: '渡しても手元に残り消えにくい性質を<strong>残存性</strong>といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：劣化なしで簡単に大量コピーできる特性', opts: ['複製性', '残存性', '伝播性', '希少性'], ans: 0, hint: 'コピー（複製）が無限に作れてしまう性質！', exp: '容易に劣化なくコピーできる性質を<strong>複製性</strong>といいます。' },
                    { label: 'エ', title: '空欄［エ］：SNS等を通じて一瞬で広範囲へ拡散する特性', opts: ['伝播性', '残存性', '複製性', '機密性'], ans: 0, hint: '電波のように広く「伝わり広まる（伝播）」性質！', exp: 'ネットワークを通じて瞬時に広がる性質を<strong>伝播性</strong>といいます。' },
                    { label: 'オ', title: '空欄［オ］：公的機関の公式発表や実体験など加工前の元情報', opts: ['1次情報', '2次情報', '3次情報', '匿名情報'], ans: 0, hint: 'まとめ記事（2次情報）の大元になっているオリジナルの元資料！', exp: '直接の見聞・実験・公式発表など加工前の情報を<strong>1次情報</strong>といいます。' },
                    { label: 'カ', title: '空欄［カ］：メディアや情報の真偽を読み解き活用する能力', opts: ['情報リテラシー', 'デジタルデバイド', 'オプトアウト権', 'アクセシビリティ'], ans: 0, hint: '情報の読み書き・批判的吟味・発信力（Literacy）！', exp: '情報を主体的に収集・吟味・発信する能力を<strong>情報リテラシー</strong>といいます。' },
                    { label: 'キ', title: '空欄［キ］：年齢・地域・経済状況などで生じるICT利用格差', opts: ['デジタルデバイド', 'フィルターバブル', 'エコーチェンバー', 'ソーシャルグラフ'], ans: 0, hint: 'デジタルによる「分断（Divide）」＝情報格差！', exp: 'ICTを使える人と使えない人の間に生じる格差を<strong>デジタルデバイド（情報格差）</strong>といいます。' }
                ]
            },
            {
                shortName: '類題2（応用）：SNSバイアス構造図＆Society 5.0 変遷表',
                badge: 'バイアスSVG図・社会変遷表（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：バブル vs エコー', body: '検索/推薦AIによる情報の泡＝<b>フィルターバブル</b>、閉鎖SNSでの意見反響＝<b>エコーチェンバー</b>！' },
                    { head: 'STEP 2：Society 1.0〜5.0', body: '1.0狩猟 → 2.0農耕 → 3.0工業 → 4.0情報 → <b>5.0超スマート社会</b>（サイバー×フィジカル融合）！' },
                    { head: 'STEP 3：IoTとファクトチェック', body: 'モノがネットにつながる＝<b>IoT</b>、複数ソースで真偽検証＝<b>ファクトチェック</b>！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        SNSや検索エンジンは便利だが、<strong>図1</strong>のような2つの認知バイアス現象に陥る危険がある。自分の好みに合った情報ばかりがAIによって表示され、異なる視点から遮断される現象を <span class="ls-blank-chip" id="ls-chip-0">ア</span> 、似た意見の仲間内だけで共感が反響し合い、意見が極端化していく現象を <span class="ls-blank-chip" id="ls-chip-1">イ</span> という。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🫧 図1：SNSの2大バイアス構造図（ア vs イ）</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">現象［ア］：AI推薦の泡に閉じ込められる</div>
                                <div class="ls-svg-dark">
                                    <svg viewBox="0 0 210 92" role="img" aria-label="フィルターバブル図">
                                        <circle cx="105" cy="46" r="38" fill="rgba(56,189,248,0.14)" stroke="#38BDF8" stroke-width="2" stroke-dasharray="4 3"/>
                                        <text x="105" y="42" fill="#FFF" font-size="10" font-weight="900" text-anchor="middle">自分</text>
                                        <text x="105" y="56" fill="#A5F3FC" font-size="8.5" font-weight="800" text-anchor="middle">好みの投稿のみ</text>
                                        <text x="32" y="22" fill="#FB7185" font-size="8.5" font-weight="900" text-anchor="middle">別意見✕</text>
                                        <text x="178" y="76" fill="#FB7185" font-size="8.5" font-weight="900" text-anchor="middle">反対意見✕</text>
                                    </svg>
                                </div>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">現象［イ］：閉鎖空間で同意見が反響増幅</div>
                                <div class="ls-svg-dark">
                                    <svg viewBox="0 0 210 92" role="img" aria-label="エコーチェンバー図">
                                        <rect x="20" y="10" width="170" height="72" rx="10" fill="rgba(251,113,133,0.12)" stroke="#FB7185" stroke-width="2"/>
                                        <text x="105" y="34" fill="#FEF08A" font-size="10" font-weight="900" text-anchor="middle">「絶対にそうだ！」⇄「同感！」</text>
                                        <text x="105" y="56" fill="#FECDD3" font-size="9" font-weight="800" text-anchor="middle">📣 同じ意見ばかりが反響し過激化</text>
                                        <text x="105" y="74" fill="#CBD5E1" font-size="8" text-anchor="middle">※反響室（Echo Chamber）効果</text>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        誤情報（フェイクニュース）の拡散を防ぐには、拡散ボタンを押す前に公的発表や複数報道で事実確認を行う <span class="ls-blank-chip" id="ls-chip-2">ウ</span> が欠かせない。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🚀 表1：人類の社会発展ステップ（Society 1.0 〜 5.0）</div>
                        <table class="ls-table">
                            <thead><tr><th>区分</th><th>社会名</th><th>特徴・核となる技術</th></tr></thead>
                            <tbody>
                                <tr><td>1.0 → 2.0 → 3.0</td><td>狩猟 → 農耕 → 工業</td><td>食料生産・大量生産の発展</td></tr>
                                <tr><td>Society 4.0</td><td>情報社会</td><td>PC・ネット普及（知識や情報の共有不足が課題）</td></tr>
                                <tr><td class="hl-blank">［エ］</td><td>超スマート社会</td><td>［オ］とフィジカル空間をAI・［カ］で高度融合</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>のとおり、日本が提唱する未来社会像は <span class="ls-blank-chip" id="ls-chip-3">エ</span> と呼ばれ、現実のフィジカル空間と仮想の <span class="ls-blank-chip" id="ls-chip-4">オ</span> を高度に融合させ、経済発展と社会的課題の解決を両立する。その基盤として、家電やセンサーなどあらゆるモノがネットに接続される仕組みを <span class="ls-blank-chip" id="ls-chip-5">カ</span> という。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：AI推薦により好みの情報の泡に隔離される現象（図1左）', opts: ['フィルターバブル', 'エコーチェンバー', 'デジタルデバイド', '炎上マーケティング'], ans: 0, hint: '見えないアルゴリズムの「フィルター」で作られた「泡（バブル）」！', exp: '検索履歴等から好みの情報だけが表示される現象を<strong>フィルターバブル</strong>といいます。' },
                    { label: 'イ', title: '空欄［イ］：閉鎖コミュニティで同じ意見が反響増幅する現象（図1右）', opts: ['エコーチェンバー', 'フィルターバブル', 'ビッグデータ解析', 'オープンデータ化'], ans: 0, hint: '小部屋（チェンバー）の中で自分の声がやまびこ（エコー）のように反響する！', exp: '似た意見ばかりが反響して極端化する現象を<strong>エコーチェンバー</strong>といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：拡散前に1次情報や複数報道で真偽を検証する行為', opts: ['ファクトチェック', 'リツイート拡散', 'ハッシュタグ検索', 'オートコンプリート'], ans: 0, hint: '「事実（Fact）」を「確認（Check）」する習慣！', exp: '情報の真偽を客観的根拠で確認する行為を<strong>ファクトチェック</strong>といいます。' },
                    { label: 'エ', title: '空欄［エ］：表1の4.0（情報社会）に続く未来社会像', opts: ['Society 5.0', 'Society 3.5', 'Web 1.0', 'Industry 2.0'], ans: 0, hint: '狩猟(1)→農耕(2)→工業(3)→情報(4)に続く5番目の社会！', exp: '情報社会の次に位置づけられる未来社会が<strong>Society 5.0</strong>です。' },
                    { label: 'オ', title: '空欄［オ］：フィジカル空間（現実）と融合する仮想空間', opts: ['サイバー空間', 'ローカル空間', 'アナログ空間', 'スタンドアロン'], ans: 0, hint: '現実（フィジカル）⇔ コンピュータネットワーク上の仮想空間（Cyber）！', exp: '<strong>サイバー空間</strong>（仮想）とフィジカル空間（現実）の高度な融合がSociety 5.0の柱です。' },
                    { label: 'カ', title: '空欄［カ］：センサーや家電などあらゆるモノがネットにつながる仕組み', opts: ['IoT', 'URL', 'CPU', 'PNG'], ans: 0, hint: 'Internet of Things（モノのインターネット）の略称3文字！', exp: 'あらゆるモノがネット接続されデータを集める仕組みを<strong>IoT</strong>といいます。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'med-rp1', tab: '答案1：ネット投稿の削除', student: '🐧 バズりペンギンの答案',
                intro: '情報の3大特性について危ない勘違いをしているペン！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: 'デジタル情報には複製性と伝播性がありSNSで一瞬で広がるペン。', isWrong: false },
                    { text: 'でも元の投稿を自分のスマホから消せばネット上から完全に消去できるペン！', isWrong: true },
                    { text: 'そのため投稿前の確認が大切だペン。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 情報の特性でビシッと論破せよ！',
                tsukkomiOpts: ['残存性＆複製性でスクショ等が残り完全消去できないよ！', '投稿後5分以内なら全世界の端末から自動消去されるよ！', 'デジタル情報は揮発性なので電源を切れば自動で消えるよ！'],
                tsukkomiAns: 0,
                diag: { id: 'soc_core', name: 'デジタルタトゥー楽観症候群', tip: '一度拡散した情報は残存性・複製性により回収不能になる！' },
                exp: '<strong>残存性・複製性</strong>があるため、元投稿を消しても他人の保存コピーは残り続けます。'
            },
            {
                id: 'med-rp2', tab: '答案2：まとめ記事は1次情報？', student: '🍌 ボクバナナの答案',
                intro: '1次情報と2次情報の区別があべこべだバナナ！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '災害やニュースの真偽を確かめるには情報源の確認が大切バナナ。', isWrong: false },
                    { text: 'SNSで10万リポストされた匿名まとめ記事はみんなが信じているので1次情報バナナ！', isWrong: true },
                    { text: '複数の信頼できる情報源を突き合わせるファクトチェックが有効バナナ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 正しい1次情報の定義でツッコめ！',
                tsukkomiOpts: ['匿名まとめ記事は2次情報！公式発表や原資料が1次情報だよ！', '10万リポストされたら2次情報から1次情報に昇格するんだよ！', '1次情報とはテレビ番組のワイドショー解説のことだよ！'],
                tsukkomiAns: 0,
                diag: { id: 'src_mix', name: '1次・2次情報ごっちゃ症候群', tip: '拡散数ではなく「大元の発表・実体験かどうか」で1次情報を見分ける！' },
                exp: 'どれだけ拡散されても誰かが要約・転載した記事は<strong>2次情報</strong>です。公式発表などの<strong>1次情報</strong>を確認しましょう。'
            },
            {
                id: 'med-rp3', tab: '答案3：バブルとエコー', student: '🐧 バズりペンギン（夜更かし）の答案',
                intro: 'SNSの2大バイアスを取り違えているペン！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '同じ意見の人だけのSNS空間で共感が反響して意見が過激化するのをエコーチェンバーというペン。', isWrong: false },
                    { text: '一方、高齢者や地域差でICTを使いこなせない格差のことをフィルターバブルというペン！', isWrong: true },
                    { text: '意識して多様な情報源に触れることが大切だペン。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 用語を正しく訂正しよう！',
                tsukkomiOpts: ['ICT利用格差はデジタルデバイドだよ！', 'ICT利用格差はSociety 5.0だよ！', 'ICT利用格差はオープンデータだよ！'],
                tsukkomiAns: 0,
                diag: { id: 'sns_bias', name: '情報社会用語ごっちゃ症候群', tip: 'ICT利用格差＝デジタルデバイド、AI推薦の隔離＝フィルターバブル！' },
                exp: 'ICT活用の格差は<strong>デジタルデバイド（情報格差）</strong>です。'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: '情報特性', text: '相手に渡しても手元に残り消えにくい情報の特性は？', o: ['残存性', '複製性', '伝播性', '揮発性'], a: 0 },
                { tag: '情報源', text: '気象庁の公式発表や本人の実験結果など加工前の元情報は？', o: ['1次情報', '2次情報', '口コミ情報', '加工情報'], a: 0 },
                { tag: 'SNS心理', text: 'AI推薦で好みの情報ばかりが表示され孤立する現象は？', o: ['フィルターバブル', 'デジタルデバイド', 'ファクトチェック', 'オープンデータ'], a: 0 },
                { tag: 'SNS心理', text: '閉鎖SNSで似た意見が反響増幅し過激化する現象は？', o: ['エコーチェンバー', 'フィルターバブル', 'デジタルデバイド', 'ソーシャルゲーム'], a: 0 },
                { tag: '情報格差', text: '年齢や地域差などで生じるICT活用の格差を何という？', o: ['デジタルデバイド', '情報リテラシー', 'Society 5.0', 'サイバー空間'], a: 0 },
                { tag: '未来社会', text: 'サイバー空間とフィジカル空間を融合する未来社会像は？', o: ['Society 5.0', 'Society 4.0', 'Society 3.0', 'Web 1.0'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 3特性', q: '一度ネットに投稿すると完全消去が難しい性質はどれ？', choices: ['① 残存性', '② 揮発性', '③ 希少性', '④ 機密性'], ans: 0, exp: '残存性・複製性・伝播性の3特性でデジタルタトゥーが生じます！' },
            { badge: 'LIVE Q2 // 1次情報', q: '最も信頼性の高い「1次情報」にあたるのはどれ？', choices: ['① 匿名まとめサイト', '② 友人のSNS投稿', '③ 気象庁の公式発表', '④ 噂のスクリーンショット'], ans: 2, exp: '公的機関の原文や直接の観測データ＝1次情報！' },
            { badge: 'LIVE Q3 // SNSの泡', q: '検索履歴等からAIが好みの情報だけを見せる現象は？', choices: ['① フィルターバブル', '② デジタルデバイド', '③ ファクトチェック', '④ クッキー削除'], ans: 0, exp: 'アルゴリズムの泡に閉じ込められる＝フィルターバブル！' },
            { badge: 'LIVE Q4 // 情報格差', q: 'ICT機器を使える人と使えない人の間に生じる格差は？', choices: ['① 情報リテラシー', '② デジタルデバイド', '③ エコーチェンバー', '④ サイバー空間'], ans: 1, exp: 'デジタルによる分断＝デジタルデバイド！' },
            { badge: 'LIVE Q5 // Society 5.0', q: 'Society 5.0でフィジカル空間と高度に融合するものは？', choices: ['① サイバー空間', '② アナログ空間', '③ 農耕空間', '④ 紙媒体空間'], ans: 0, exp: '現実(フィジカル)と仮想(サイバー)の融合がSociety 5.0！' }
        ]
    });

    window.appExamSuite = suite;
    window.addEventListener('DOMContentLoaded', () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
    });
})();
