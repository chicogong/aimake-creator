import { lucideIcon } from './icons.js';

export const CALM_STUDIO_MARKUP = `
  <!-- 46px Single-Row Translucent Atelier Top Bar -->
  <header class="topbar">
    <div class="topbar-left">
      <button class="icon-btn" id="btn-toggle-sidebar" title="收起/展开工作区栏 (⌘\\)" aria-label="切换工作区栏">
        ${lucideIcon('panelLeft', 'ic ic-lg')}
      </button>

      <button class="workspace-pill" id="btn-workspace-switcher" title="切换或新建创作工作区">
        <span class="brand-mark-badge" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 512 512" fill="none">
            <path fill="#6951FF" d="M117 121 L258 79 Q293 69 286 103 L231 370 Q226 394 205 394 H117 Q93 394 93 370 V148 Q93 130 117 121 Z"></path>
            <rect fill="#FFCB49" x="304" y="98" width="156" height="156" rx="28"></rect>
            <path fill="#B7AAFF" d="M292 273 H346 Q364 273 360 296 L345 379 Q342 395 321 395 H276 Q258 395 263 377 L281 295 Q285 273 292 273 Z"></path>
            <path fill="#FF6B74" d="M460 282 V368 Q460 395 432 395 H361 Q358 395 359 384 C367 316 399 286 448 282 Z"></path>
          </svg>
        </span>
        <span class="workspace-name" id="workspace-name-label">Aimake 创作工作区</span>
        ${lucideIcon('chevronDown', 'ic ic-sm')}
      </button>
    </div>

    <!-- Center: Clean End-to-End Closed-Loop Progress Anchor -->
    <nav class="loop-stepper" aria-label="端到端创作闭环">
      <button class="loop-step" data-loop-step="intake" title="拖入或粘贴素材，自动沉淀到工作区知识库">素材</button>
      <span class="loop-sep">·</span>
      <button class="loop-step" data-loop-step="author" title="协同创作与大纲推演">创作</button>
      <span class="loop-sep">·</span>
      <button class="loop-step active" data-loop-step="stage" title="实时视觉舞台与所见即所得微调">舞台</button>
      <span class="loop-sep">·</span>
      <button class="loop-step" data-loop-step="deliver" title="多模态成品交付与资产归档回流">交付</button>
    </nav>

    <!-- Right: 3 Tactile Primary Actions with Crisp Lucide Icons -->
    <div class="topbar-right">
      <button class="btn btn-ai-trigger" id="btn-open-ai" title="协同创作与智能改稿 (⌘J / 选择创作工具)">
        <span class="live-dot" id="live-sync-dot" style="display:none"></span>
        ${lucideIcon('workflow')}
        <span>协同创作</span>
        ${lucideIcon('chevronDown', 'ic ic-sm')}
      </button>

      <button class="btn btn-radar-trigger" id="btn-open-radar" title="浏览近期消息和原文">
        ${lucideIcon('flame')}
        <span>灵感雷达</span>
      </button>

      <button class="btn" id="btn-open-gallery" title="浏览视觉风格和示例作品">
        ${lucideIcon('layoutGrid')}
        <span>风格与同款</span>
      </button>

      <button class="icon-btn" id="btn-open-settings" aria-label="设置" title="设置（⌘,）" aria-controls="studio-settings" aria-expanded="false">
        ${lucideIcon('settings')}
      </button>

      <button class="btn btn-primary" id="btn-open-export" title="一键导出高清图、公众号、PDF、PPTX 或口播视频">
        ${lucideIcon('upload')}
        <span>导出</span>
      </button>
    </div>
  </header>

  <nav class="workspace-tabs-bar" aria-label="工作区标签">
    <div class="workspace-tab-list" id="workspace-tabs-list" role="tablist" aria-label="已打开的工作区"></div>
    <button class="icon-btn workspace-tab-add" id="btn-add-workspace-tab" aria-label="打开更多工作区" title="打开更多工作区" aria-controls="popover-workspace">
      ${lucideIcon('plus', 'ic ic-sm')}
    </button>
  </nav>

  <!-- Main Workspace Shell -->
  <div class="shell-body" id="shell-body">
    <!-- Left Collapsible Workspace Rail -->
    <aside class="sidebar" aria-label="工作区导航">
      <div class="sidebar-scroll">
        <div class="sidebar-shortcuts">
          <button class="nav-item" id="btn-sidebar-radar">${lucideIcon('flame', 'ic ic-sm')} 灵感雷达</button>
          <button class="nav-item" id="btn-open-trending">${lucideIcon('layoutGrid', 'ic ic-sm')} 示例作品</button>
        </div>

        <!-- Claude-Style Unified Category Filter Pills -->
        <div class="category-pills" id="category-pills" role="tablist" aria-label="项目分类">
          <button class="cat-pill active" data-category="all" role="tab" aria-selected="true">全部</button>
          <button class="cat-pill" data-category="social" role="tab" aria-selected="false">自媒体</button>
          <button class="cat-pill" data-category="tech" role="tab" aria-selected="false">前沿科技</button>
          <button class="cat-pill" data-category="work" role="tab" aria-selected="false">工作汇报</button>
          <button class="cat-pill" data-category="life" role="tab" aria-selected="false">生活复盘</button>
        </div>

        <div class="nav-group">
          <div class="nav-group-head">
            <span>作品集 <span id="decks-count"></span></span>
            <button class="nav-add-btn" id="btn-new-deck">
              <svg class="ic ic-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"></path></svg>
              <span>新建</span>
            </button>
          </div>
          <div class="nav-list" id="deck-list"></div>
        </div>

        <div class="nav-group">
          <div class="nav-group-head">
            <span>素材与知识 <span id="sources-count">(0)</span></span>
            <button class="nav-add-btn" id="btn-add-source">
              <svg class="ic ic-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3.2v9.6M3.2 8h9.6"></path></svg>
              <span>采集</span>
            </button>
          </div>
          <div class="nav-list" id="source-list"></div>
        </div>

        <div class="nav-group">
          <div class="nav-group-head">
            <span>已导出成品 <span id="exports-count">(0)</span></span>
            <button class="nav-add-btn" id="btn-refresh-exports">刷新</button>
          </div>
          <div class="nav-list" id="export-list">
            <div class="nav-empty">正在查找已导出文件…</div>
          </div>
        </div>
      </div>

      <div class="sidebar-footer">
        <button class="skill-badge-btn" id="btn-open-skills" title="查看并管理当前工作区实体预设的 7 大闭环 Skill（零全局污染）">
          <span class="skill-badge-left">
            <span class="live-dot"></span>
            <span id="preset-skill-summary">7/7 预设 Skill 就绪</span>
          </span>
          <svg class="ic ic-sm" style="color:var(--ink-muted)" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 4.5 10 8l-3.5 3.5"></path></svg>
        </button>
      </div>
    </aside>

    <!-- Center 85%+ Calm Visual Stage -->
    <main class="stage-wrap">
      <!-- Floating Glassmorphism Canvas Status Bar -->
      <div class="stage-status-bar" id="stage-status-bar" aria-label="画板状态">
        <span class="status-indicator-dot pulse"></span>
        <span class="status-label" id="status-deck-name">作品加载中</span>
        <span class="status-sep">·</span>
        <span id="status-aspect-val">16:9</span>
        <span class="status-sep">·</span>
        <span id="status-slide-text">第 1 / 4 页</span>
        <span class="status-sep">·</span>
        <button class="context-moat-pill" id="btn-toggle-context-drawer" title="查看当前作品引用的知识库萃取、素材溯源与上下文壁垒 (⌘I)">
          <svg class="ic ic-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="M8 5v3m0 2.5h.01"/></svg>
          <span id="context-moat-text">作品引用</span>
        </button>
      </div>

      <div class="live-sync-pill" id="live-sync-banner">
        <span class="live-dot pulse"></span>
        <span id="live-sync-text">已实时同步更新工作区作品</span>
      </div>

      <div class="stage-viewport">
        <iframe id="preview-frame" title="Aimake 实时视觉舞台"></iframe>
      </div>

      <!-- In-window source and citation details -->
      <aside class="drawer context-drawer workspace-view" id="context-drawer" aria-label="作品引用">
        <div class="context-drawer-header">
          <div class="context-drawer-title">
            <svg class="ic ic-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2.5 3.5h11v9H2.5z"/><path d="M5.5 3.5v9M2.5 7h11"/></svg>
            <span>作品引用</span>
          </div>
          <button class="icon-btn" id="btn-close-context-drawer" title="关闭抽屉 (Esc)">
            <svg class="ic ic-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 4l8 8M12 4l-8 8"/></svg>
          </button>
        </div>
        <div class="context-drawer-body">
          <!-- Section 1: Knowledge Extraction (Wiki) -->
          <div class="context-section">
            <div class="context-section-head">
              <span class="context-section-title">知识库萃取 · Wiki</span>
              <span class="context-badge" id="drawer-wiki-count">沉淀中</span>
            </div>
            <div class="context-card-list" id="drawer-wiki-list">
              <div class="context-card">
                <span class="context-card-title">[[token-governance]]</span>
                <span class="context-card-desc"><=3000 Token 上下文路由与防幻觉实体地图</span>
                <span class="context-card-meta"><span>知识复利</span><span>·</span><span>私有留存</span></span>
              </div>
              <div class="context-card">
                <span class="context-card-title">[[audience-of-one]]</span>
                <span class="context-card-desc">个人软件觉醒：为一人而做的本地高密度工具</span>
                <span class="context-card-meta"><span>Karpathy 原则</span><span>·</span><span>已核验</span></span>
              </div>
            </div>
          </div>

          <!-- Section 2: Grounded News & Sources -->
          <div class="context-section">
            <div class="context-section-head">
              <span class="context-section-title">一线情报与时事 · Radar</span>
              <button class="context-action-btn" id="drawer-btn-refresh-radar">更新雷达</button>
            </div>
            <div class="context-card-list" id="drawer-sources-list">
              <div class="context-card">
                <span class="context-card-title">@karpathy: Vibe Coding 软件范式转移</span>
                <span class="context-card-desc">X 4.8M+ 浏览爆款，敲击代码行数归零，跟随机感对话</span>
                <span class="context-card-meta"><span>4.8M views</span><span>·</span><span>已沉淀到素材库</span></span>
              </div>
              <div class="context-card">
                <span class="context-card-title">Google Antigravity & Gemini 4: 全新 Agent 协同范式</span>
                <span class="context-card-desc">深度解构端侧智能与自主协同架构，AI Native 时代研发标准</span>
                <span class="context-card-meta"><span>2026 前沿</span><span>·</span><span>已关联当前作品</span></span>
              </div>
            </div>
          </div>

          <!-- Section 3: Multimodal Artifacts -->
          <div class="context-section">
            <div class="context-section-head">
              <span class="context-section-title">全域多模态同款交付</span>
              <span class="context-badge">5 大介质</span>
            </div>
            <div class="context-artifacts-grid" id="drawer-artifacts-list">
              <div class="artifact-tile"><span class="artifact-icon">📱</span><span class="artifact-name">小红书 3:4 卡片</span></div>
              <div class="artifact-tile"><span class="artifact-icon">📄</span><span class="artifact-name">微信排版富文本</span></div>
              <div class="artifact-tile"><span class="artifact-icon">📊</span><span class="artifact-name">可编辑 PPTX</span></div>
              <div class="artifact-tile"><span class="artifact-icon">📑</span><span class="artifact-name">矢量高清 PDF</span></div>
              <div class="artifact-tile"><span class="artifact-icon">🎬</span><span class="artifact-name">60fps 动效短视频</span></div>
            </div>
          </div>
        </div>
      </aside>

      <!-- Floating Bottom Filmstrip & Tactile Dock (Linear / Apple Keynote Restrained 5 Core Control Groups) -->
      <div class="stage-dock" role="toolbar" aria-label="舞台快捷栏">
        <!-- 群组 1: 页码导航与快捷页面操作 -->
        <div class="slide-nav-group" role="group" aria-label="幻灯片导航与页面管理">
          <button class="dock-icon-btn" id="btn-prev-slide" title="上一页 (← / PageUp)" aria-label="上一页">
            ${lucideIcon('chevronLeft', 'ic ic-sm')}
          </button>
          <div class="slide-pills-wrap">
            <div class="slide-pills" id="slide-pills"></div>
          </div>
          <button class="dock-icon-btn" id="btn-next-slide" title="下一页 (→ / Space / PageDown)" aria-label="下一页">
            ${lucideIcon('chevronRight', 'ic ic-sm')}
          </button>
          <div class="slide-quick-actions" role="group" aria-label="页面增删复制">
            <button class="dock-icon-btn" id="btn-add-slide" title="在当前页后新增一页 (+)" aria-label="新增页">
              ${lucideIcon('plus', 'ic ic-sm')}
            </button>
            <button class="dock-icon-btn" id="btn-dup-slide" title="复制当前页" aria-label="复制页">
              ${lucideIcon('copy', 'ic ic-sm')}
            </button>
            <button class="dock-icon-btn dock-icon-btn-danger" id="btn-del-slide" title="删除当前页" aria-label="删除页">
              ${lucideIcon('trash', 'ic ic-sm')}
            </button>
          </div>
        </div>

        <div class="dock-divider" aria-hidden="true"></div>

        <!-- 群组 2: 画幅比例小胶囊 -->
        <button class="dock-chip" id="btn-dock-aspect" title="切换画幅比例（16:9, 9:16, 3:4, 1:1, 4:5）">
          <svg class="ic ic-sm" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="11" height="9" rx="2"/></svg>
          <span id="active-aspect-label">16:9</span>
          ${lucideIcon('chevronDown', 'ic ic-sm')}
        </button>

        <!-- 群组 3: 模板快速切换触发器 -->
        <button class="dock-chip" id="btn-dock-style" title="快速切换 36 套视觉风格或一键做同款">
          ${lucideIcon('layers', 'ic ic-sm')}
          <span id="active-style-label">瑞士网格</span>
          ${lucideIcon('chevronDown', 'ic ic-sm')}
        </button>

        <div class="dock-divider" aria-hidden="true"></div>

        <!-- 群组 4: 自适应缩放与全屏演示 -->
        <button class="dock-chip dock-chip-muted" id="btn-dock-zoom" title="切换自适应缩放 / 100% 原比例">自适应</button>
        <button class="dock-icon-btn" id="btn-dock-fullscreen" title="全屏演示模式 (F)" aria-label="全屏演示">
          ${lucideIcon('maximize', 'ic ic-sm')}
        </button>

        <div class="dock-divider" aria-hidden="true"></div>

        <!-- 群组 5: 分镜助手胶囊 -->
        <button class="dock-chip dock-chip-ai" id="btn-toggle-chat" title="展开/收起分镜助手 (⌘J)">
          ${lucideIcon('pencil', 'ic ic-sm')}
          <span>分镜助手</span>
        </button>

        <!-- 群组 6: 命令面板 (⌘K) -->
        <button class="dock-chip dock-chip-muted" id="btn-open-cmdk" title="打开命令面板 (⌘K)">⌘K</button>

        <!-- Secondary preserved elements in DOM for keyboard shortcuts and event listeners -->
        <div class="dock-actions-secondary" style="display:none;" aria-hidden="true">
          <button class="dock-chip dock-chip-wechat" id="btn-quick-copy-wechat" title="一键复制微信公众号富文本，直粘后台">
            ${lucideIcon('copy', 'ic ic-sm')}
            <span>复制公众号</span>
          </button>
          <button class="dock-chip dock-chip-muted" id="btn-dock-locale" title="切换作品排版语言">
            <span id="active-locale-label">中文</span>
            ${lucideIcon('chevronDown', 'ic ic-sm')}
          </button>
          <button class="dock-chip dock-chip-muted" id="btn-open-polish" title="去 AI 味精修、素材入库与源码编辑">微调</button>
        </div>
      </div>
      <!-- In-window delivery view -->
      <section class="drawer workspace-view" id="drawer-export" aria-label="交付">
        <div class="drawer-head">
          <div>
            <h3 class="drawer-title">交付</h3>
            <p class="drawer-sub">选择要导出的格式，生成后可以在这里预览。</p>
          </div>
          <button class="icon-btn" data-close-drawer aria-label="关闭">
            <svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"></path></svg>
          </button>
        </div>
        <div class="drawer-body delivery-layout">
          <div class="delivery-formats">
            <section class="delivery-section" aria-labelledby="export-document-title">
              <div class="delivery-section-head">
                <h4 id="export-document-title">图片和文档</h4>
                <span class="delivery-note" id="export-doctor-badge">检查导出环境…</span>
              </div>
              <div class="export-grid">
                <button class="btn btn-primary" id="btn-export-png">PNG 高清图组</button>
                <button class="btn" id="btn-export-pdf">PDF</button>
                <button class="btn" id="btn-export-pptx">可编辑 PPTX</button>
                <button class="btn" id="btn-export-wechat">复制公众号富文本</button>
              </div>
            </section>

            <section class="delivery-section" aria-labelledby="export-video-title">
              <h4 id="export-video-title">视频</h4>
              <div class="export-grid">
                <button class="btn" id="btn-export-mp4">静音 MP4</button>
                <button class="btn" id="btn-export-mp4-narrated">MP4 · 配音与字幕</button>
              </div>
              <details class="delivery-options">
                <summary>视频参数</summary>
                <div class="export-grid">
                  <label for="export-fps">帧率
                    <select id="export-fps" class="search-input">
                      <option value="24">24 fps</option>
                      <option value="30">30 fps</option>
                      <option value="60">60 fps</option>
                    </select>
                  </label>
                  <label for="export-sps">每页时长（秒）
                    <input id="export-sps" type="number" min="1" max="15" value="2" class="search-input" />
                  </label>
                </div>
              </details>
            </section>

            <section class="delivery-section" aria-labelledby="delivery-social-title">
              <h4 id="delivery-social-title">社交媒体</h4>
              <a class="btn btn-sm" id="btn-compose-x" href="https://x.com/intent/tweet" target="_blank" rel="noopener noreferrer">在 X 撰写</a>
            </section>

            <details class="delivery-section delivery-capcut">
              <summary>剪映 / CapCut 草稿</summary>
              <p class="delivery-note" id="capcut-install-badge">检查剪映…</p>
              <div class="export-grid">
                <button class="btn" id="btn-export-capcut-folder">导出草稿文件夹</button>
                <button class="btn" id="btn-export-capcut-inject">写入剪映草稿箱</button>
              </div>
            </details>
          </div>

          <section class="delivery-preview" aria-labelledby="export-preview-title">
            <div class="delivery-section-head">
              <h4 id="export-preview-title">成品预览</h4>
              <button class="btn btn-sm" id="btn-compound-wiki">存入知识库</button>
            </div>
            <div id="export-preview-stage" class="media-preview-box" aria-live="polite">
              <p class="delivery-empty">导出后会在这里看到文件。也可以从左侧打开已有成品。</p>
            </div>
          </section>
        </div>
      </section>

      <!-- In-window library, intake, and source editing -->
      <section class="drawer workspace-view" id="drawer-polish" aria-label="素材与作品工具">
        <div class="drawer-head">
          <div>
            <h3 class="drawer-title" id="polish-drawer-title">素材与作品工具</h3>
            <p class="drawer-sub" id="polish-drawer-sub" hidden></p>
          </div>
          <button class="icon-btn" data-close-drawer aria-label="关闭">
            <svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"></path></svg>
          </button>
        </div>
        <div class="drawer-body">
          <div class="workspace-tabs" role="group" aria-label="资料与编辑工具">
            <button class="workspace-tab" data-polish-tab="wiki">阅读资料</button>
            <button class="workspace-tab" data-polish-tab="intake">添加素材</button>
            <button class="workspace-tab" data-polish-tab="source">源码编辑器 (⌘E)</button>
            <button class="workspace-tab active" data-polish-tab="humanize">文字精修</button>
          </div>

          <div id="polish-panel-humanize">
            <div class="section-block">
              <h4>文字检查</h4>
              <p>检查套话和重复表达。</p>
              <div style="display:flex;gap:8px;">
                <button class="btn" id="btn-humanize-audit">检查文字</button>
                <button class="btn btn-primary" id="btn-humanize-apply">应用润色</button>
              </div>
              <div id="humanize-result" style="margin-top:10px;font-size:12px;color:var(--ink-secondary);line-height:1.55;"></div>
            </div>
          </div>

          <div id="polish-panel-intake" style="display:none;">
            <div class="section-block">
              <h4>添加素材</h4>
              <p>粘贴正文，或拖入 Markdown 和文本文件。</p>
              <label class="field-label" for="intake-title">素材标题</label>
              <input class="search-input" id="intake-title" placeholder="例如：2026 Q3 用户访谈纪要" />
              <label class="field-label" for="intake-source-url">来源链接（可选）</label>
              <input class="search-input" id="intake-source-url" placeholder="https://…" />
              <label class="field-label" for="intake-content">素材正文</label>
              <textarea class="textarea-clean" id="intake-content" placeholder="粘贴原始正文、关键数据或想法碎片…"></textarea>
              <div style="margin-top:10px;display:flex;justify-content:flex-end;gap:8px;">
                <button class="btn" id="btn-intake-to-deck" title="以当前素材为事实依据一键生成幻灯片草稿">生成作品草稿</button>
                <button class="btn btn-primary" id="btn-submit-intake">保存素材</button>
              </div>
            </div>
          </div>

          <div id="polish-panel-source" style="display:none;">
            <textarea class="code-editor" id="markdown-editor" aria-label="Markdown 源码" spellcheck="false"></textarea>
            <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <button class="btn" id="btn-markdown-undo" title="撤回（⌘Z / Ctrl+Z）">撤回</button>
                <button class="btn" id="btn-markdown-redo" title="重做（⇧⌘Z / Ctrl+Y）">重做</button>
                <button class="btn" id="btn-import-cover">插入封面图</button>
                <input type="file" id="cover-image-file" accept=".jpg,.jpeg,.png" hidden />
              </div>
              <button class="btn btn-primary" id="btn-save-source">保存源码</button>
            </div>
            <p style="font-size:11.5px;color:var(--ink-muted);">把光标放在封面页的空行，或选中旧图片引用来替换。支持 Bento、暖阳杂志和 LinkedIn 轮播模板的 JPEG 或 PNG。</p>
          </div>

          <div id="polish-panel-wiki" style="display:none;">
            <article class="source-reader" aria-label="资料预览">
              <div class="source-reader-path" id="source-reader-path"></div>
              <div id="source-reader-content" aria-live="polite">从左侧选择 Markdown 或文本资料。</div>
            </article>
            <details class="source-reader-inspection" id="wiki-inspection">
              <summary>引用校验</summary>
              <div id="wiki-summary-box" style="font-size:12px;color:var(--ink-secondary);line-height:1.6;">正在读取工作区知识库…</div>
              <div style="margin-top:10px;display:flex;gap:8px;">
                <button class="btn btn-sm" id="btn-wiki-refresh">刷新校验</button>
                <button class="btn btn-sm" id="btn-wiki-visuals">导出知识导图 (Canvas/Mermaid)</button>
              </div>
            </details>
          </div>
        </div>
      </section>

      <section class="settings-page" id="studio-settings" aria-labelledby="settings-title" hidden>
        <header class="settings-header">
          <h2 id="settings-title">设置</h2>
          <button id="btn-close-settings" class="btn" type="button">返回工作台</button>
        </header>
        <div class="settings-layout">
          <nav class="settings-nav" aria-label="设置分类">
            <span>应用</span>
            <button data-settings-tab="general" aria-controls="settings-general" aria-current="true">外观与快捷键</button>
            <button data-settings-tab="tools" aria-controls="settings-tools">创作工具</button>
            <button data-settings-tab="delivery" aria-controls="settings-delivery">交付偏好</button>
            <span>当前工作区</span>
            <button data-settings-tab="workspace" aria-controls="settings-workspace">工作区</button>
            <button data-settings-tab="models" aria-controls="settings-models">模型</button>
            <button data-settings-tab="sources" aria-controls="settings-sources">素材与订阅</button>
          </nav>
          <div class="settings-content">
            <section id="settings-general" data-settings-panel="general" aria-labelledby="settings-general-title">
              <h3 id="settings-general-title">外观与快捷键</h3>
              <div class="settings-group">
    <fieldset>
      <legend>外观</legend>
      <label><input type="radio" name="studio-appearance" value="light" />浅色</label>
      <label><input type="radio" name="studio-appearance" value="paper" />暖纸色</label>
      <label><input type="radio" name="studio-appearance" value="dark" />深色</label>
      <label><input type="radio" name="studio-appearance" value="system" />跟随系统</label>
    </fieldset>
              </div>
              <section class="settings-group">
                <h4>快捷键</h4>
                <dl class="settings-shortcuts">
                  <div><dt>打开设置</dt><dd><kbd>⌘ ,</kbd></dd></div>
                  <div><dt>命令面板</dt><dd><kbd>⌘ K</kbd></dd></div>
                  <div><dt>Markdown 源码</dt><dd><kbd>⌘ E</kbd></dd></div>
                  <div><dt>分镜助手</dt><dd><kbd>⌘ J</kbd></dd></div>
                </dl>
              </section>
            </section>
            <section id="settings-tools" data-settings-panel="tools" aria-labelledby="settings-tools-title" hidden>
              <h3 id="settings-tools-title">创作工具</h3>
              <div class="settings-group">
                <h4>默认终端</h4>
    <div class="terminal-strip" id="terminal-picker-strip" aria-label="选择偏好的终端"></div>
              </div>
            </section>
            <section id="settings-delivery" data-settings-panel="delivery" aria-labelledby="settings-delivery-title" hidden>
              <h3 id="settings-delivery-title">交付偏好</h3>
              <div class="settings-group">
                <h4>视频默认参数</h4>
                <div class="settings-fields">
                  <label>帧率<select id="settings-video-fps" class="search-input">
                    <option value="24">24 fps</option><option value="30">30 fps</option><option value="60">60 fps</option>
                  </select></label>
                  <label>每页时长（秒）<input id="settings-video-seconds" class="search-input" type="number" value="2" min="1" max="15" /></label>
                </div>
              </div>
              <div class="settings-group">
                <h4>当前工作区的输出目录</h4>
                <p class="settings-path" id="settings-export-path"></p>
              </div>
            </section>
            <section id="settings-workspace" data-settings-panel="workspace" aria-labelledby="settings-workspace-title" hidden>
              <h3 id="settings-workspace-title">工作区</h3>
              <div class="settings-group">
                <h4 id="settings-workspace-name"></h4>
                <p class="settings-path" id="settings-workspace-path"></p>
              </div>
              <div class="settings-group">
                <h4>预设 Skill</h4>
                <button class="btn btn-sm" id="btn-settings-skills">查看已安装的 Skill</button>
              </div>
            </section>
            <section id="settings-models" data-settings-panel="models" aria-labelledby="settings-models-title" hidden>
              <h3 id="settings-models-title">模型</h3>
              <p class="settings-description">连接仅用于当前工作区。</p>
      <div class="settings-form" id="chat-settings-box">
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--ink-secondary);font-weight:600;">
          <span>OpenAI 兼容模型</span>
          <span id="cfg-ai-status" style="font-size:10.5px;color:var(--ink-muted);">未配置</span>
        </div>
        <div class="chat-preset-row" id="chat-preset-row">
          <button type="button" class="chat-preset-pill" data-ai-preset="deepseek">DeepSeek</button>
          <button type="button" class="chat-preset-pill" data-ai-preset="hunyuan">腾讯混元</button>
          <button type="button" class="chat-preset-pill" data-ai-preset="openai">OpenAI</button>
          <button type="button" class="chat-preset-pill" data-ai-preset="ollama">Ollama 本地</button>
        </div>
        <div class="chat-cfg-row">
          <label>API 地址<input class="chat-cfg-input" id="cfg-ai-baseurl" placeholder="https://api.deepseek.com/v1" /></label>
          <label>模型名<input class="chat-cfg-input" id="cfg-ai-model" placeholder="模型 ID" /></label>
        </div>
        <label>API Key<input class="chat-cfg-input" id="cfg-ai-apikey" type="password" placeholder="本地模型可留空" /></label>
        <div class="chat-cfg-actions">
          <button type="button" class="btn btn-xs btn-ghost" id="btn-clear-ai-cfg">清除 Key</button>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-xs btn-primary" id="btn-save-ai-cfg">保存并启用</button>
          </div>
        </div>
      </div>
            </section>
            <section id="settings-sources" data-settings-panel="sources" aria-labelledby="settings-sources-title" hidden>
              <h3 id="settings-sources-title">素材与订阅</h3>
              <div class="settings-group">
                <label>雷达语言<select id="settings-radar-language" class="search-input">
                  <option value="zh-CN">中文优先</option><option value="all">全部语言</option>
                </select></label>
              </div>
              <div class="settings-group">
                <h4>工作区订阅</h4>
                <div id="settings-feed-list" aria-live="polite"></div>
                <form id="settings-feed-form" class="settings-fields">
                  <label>名称<input id="settings-feed-name" class="search-input" placeholder="例如：科技新闻" /></label>
                  <label>RSS 或 Atom 地址<input id="settings-feed-url" class="search-input" type="url" required /></label>
                  <label>检查间隔（分钟）<input id="settings-feed-interval" class="search-input" type="number" min="5" value="30" required /></label>
                  <button class="btn btn-primary" type="submit">添加订阅</button>
                </form>
              </div>
            </section>
          </div>
        </div>
      </section>

    </main>

    <!-- Right Collapsible AI Chat Co-Pilot Drawer ("1+1" Real AI + CLI) -->
    <aside class="chat-panel collapsed" id="chat-panel" aria-label="分镜助手与改稿面板">
      <div class="chat-panel-head">
        <div class="chat-title-group">
          ${lucideIcon('pencil', 'ic ic-sm')}
          <span class="chat-title-text">分镜助手</span>
          <span class="chat-slide-badge" id="chat-active-slide-badge">当前页 01</span>
        </div>
        <div style="display:flex;align-items:center;gap:4px;">
          <button class="icon-btn" id="btn-chat-settings" title="模型 API 与本机 CLI 设置" aria-label="模型设置">
            ${lucideIcon('settings', 'ic ic-sm')}
          </button>
          <button class="icon-btn" id="btn-chat-clear" title="清空对话历史" aria-label="清空对话">
            ${lucideIcon('trash', 'ic ic-sm')}
          </button>
          <button class="icon-btn" id="btn-close-chat" title="收起对话面板 (⌘J)" aria-label="收起面板">
            ${lucideIcon('x', 'ic ic-sm')}
          </button>
        </div>
      </div>

      <!-- Quick Action Pills Strip (wrapped cleanly with Lucide icons, never clipped) -->
      <div class="chat-pills-strip" id="chat-quick-pills">
        <button class="chat-action-chip" data-chat-intent="extract_quote">${lucideIcon('quote', 'ic ic-sm')} 提炼金句卡片</button>
        <button class="chat-action-chip" data-chat-intent="bento_style">${lucideIcon('layoutGrid', 'ic ic-sm')} 转为 Bento 风格</button>
        <button class="chat-action-chip" data-chat-intent="presentation_outline">${lucideIcon('listOrdered', 'ic ic-sm')} 生成演讲大纲</button>
        <button class="chat-action-chip" data-chat-intent="bilingual_translate">${lucideIcon('globe', 'ic ic-sm')} 翻译为双语</button>
        <button class="chat-action-chip" data-chat-intent="humanize">${lucideIcon('wand', 'ic ic-sm')} 去 AI 味</button>
        <button class="chat-action-chip" data-chat-intent="speech_notes">${lucideIcon('mic', 'ic ic-sm')} 口播逐字稿</button>
        <button class="chat-action-chip" data-chat-intent="insert_block">${lucideIcon('barChart', 'ic ic-sm')} 对比/指标</button>
        <button class="chat-action-chip" data-chat-intent="expand_slide">${lucideIcon('plus', 'ic ic-sm')} 扩充本页</button>
        <button class="chat-action-chip" data-chat-intent="add_slide">${lucideIcon('filePlus', 'ic ic-sm')} 新增幻灯片</button>
      </div>

      <!-- Message History Thread -->
      <div class="chat-messages-wrap" id="chat-messages-list">
        <div class="chat-msg ai">
          <strong>Aimake 对话创作副驾驶</strong>
          <p style="margin:4px 0 0;color:var(--ink-secondary);">
            支持 <strong>OpenAI 兼容 API</strong>（设置 → 模型）或自动调用本机 <strong>CodeBuddy / Claude / OpenCode / Codex / AGY</strong>。所有改稿无损写回当前页，支持跨重启一键撤销。
          </p>
        </div>
      </div>

      <!-- Input Area with Engine Selector -->
      <div class="chat-input-area">
        <textarea class="chat-input-textarea" id="chat-input" placeholder="输入创作指令（例如：把这页改成三栏对比 / 翻译成英文 / 根据需求新增一页）…" rows="2"></textarea>
        <div class="chat-input-controls">
          <select class="chat-mode-select" id="chat-mode-selector" title="选择 AI 执行引擎">
            <option value="auto">自动选择（API / 本机 CLI）</option>
            <option value="offline">离线快捷工具（去AI味 / 骨架）</option>
          </select>
          <button class="btn btn-primary btn-sm" id="btn-chat-send">
            <span>发送</span>
            ${lucideIcon('send', 'ic ic-sm')}
          </button>
        </div>
      </div>
    </aside>
  </div>

  <!-- Popover 1: Workspace Switcher -->
  <div class="popover" id="popover-workspace" style="left: 48px; width: 326px;">
    <div class="popover-section-title">当前工作区</div>
    <div style="padding: 2px 8px 8px;">
      <div style="font-size:13px;font-weight:650;" id="pop-ws-name">—</div>
      <div style="font-size:11px;color:var(--ink-muted);word-break:break-all;margin-top:2px;" id="pop-ws-path">—</div>
    </div>
    <div class="popover-sep"></div>
    <div class="popover-section-title">最近工作区</div>
    <div id="recent-workspace-list"></div>
    <div class="popover-sep"></div>
    <button class="nav-item" id="btn-create-workspace-modal">
      <span class="nav-item-title" style="color:var(--accent);font-weight:600;">+ 新建创作工作区</span>
    </button>
    <button class="nav-item" id="btn-open-folder-workspace">
      <span class="nav-item-title">打开本地文件夹作为工作区…</span>
    </button>
  </div>

  <!-- Popover 2: Beginner-Friendly AI Studio & Terminal Session Launcher -->
  <div class="popover ai-popover" id="popover-ai">
    <button class="nav-item" id="btn-popover-open-chat" style="background:var(--accent-soft);border-radius:8px;margin-bottom:10px;padding:8px 10px;">
      <span class="nav-item-title" style="color:var(--accent);font-weight:600;display:inline-flex;align-items:center;gap:6px;">${lucideIcon('pencil', 'ic ic-sm')} 展开分镜助手面板 (⌘J)</span>
    </button>
    <div class="popover-section-title">
      <span>① 创作需求速选（点一下即选好）</span>
    </div>
    <div class="recipe-grid" id="ai-recipe-grid"></div>
    <input class="search-input" id="ai-custom-goal" style="height:32px;font-size:12px;margin-bottom:6px;" placeholder="或者用一句话补充你的想法（可选，例如：面向职场新人）…" />

    <div class="popover-sep"></div>
    <div class="popover-section-title">
      <span>② 桌面图形创作工具（免终端 · 开箱即用）</span>
    </div>
    <div id="agent-gui-list"></div>

    <div class="popover-sep"></div>
    <div class="popover-section-title">
      <span>③ 终端创作会话（自动用所选终端打开）</span>
    </div>

    <div id="agent-cli-list"></div>

    <div class="popover-sep"></div>
    <div style="display:flex; flex-direction:column; gap:6px; padding:2px 2px 0;">
      <div style="display:flex; gap:6px;">
        <button class="btn btn-sm btn-primary" style="flex:1;justify-content:center;" id="btn-copy-ready-cmd" title="复制包含富上下文 prompt 的完整 CLI 运行命令">1-Click 运行命令</button>
        <button class="btn btn-sm btn-ghost" style="flex:1;justify-content:center;" id="btn-copy-ai-prompt" title="仅复制结构化 Prompt">仅复制创作指令</button>
      </div>
      <button class="btn btn-xs btn-ghost" id="btn-launcher-settings">模型与工具设置</button>
    </div>
  </div>

  <!-- Popover 3: Custom Locale Picker (No Ugly Native Select!) -->
  <div class="popover" id="popover-locale" style="top:auto; bottom:68px; left:50%; transform:translateX(-50%); min-width:168px; padding:6px;">
    <button class="nav-item" data-pick-locale="zh-CN"><span class="nav-item-title">简体中文</span><span class="nav-item-sub">zh-CN</span></button>
    <button class="nav-item" data-pick-locale="en"><span class="nav-item-title">English</span><span class="nav-item-sub">EN</span></button>
    <button class="nav-item" data-pick-locale="ja"><span class="nav-item-title">日本語</span><span class="nav-item-sub">JA</span></button>
    <button class="nav-item" data-pick-locale="ko"><span class="nav-item-title">한국어</span><span class="nav-item-sub">KO</span></button>
  </div>

  <!-- Popover 4: Aspect Ratio Switcher -->
  <div class="popover" id="popover-aspect" style="top:auto; bottom:68px; left:50%; transform:translateX(-50%); min-width:190px; padding:6px;">
    <div class="popover-section-title">选择画幅比例</div>
    <button class="nav-item" data-pick-aspect="16:9"><span class="nav-item-title">16:9 · 宽屏 PPT / 发布会</span></button>
    <button class="nav-item" data-pick-aspect="3:4"><span class="nav-item-title">3:4 · 小红书 / 知识卡</span></button>
    <button class="nav-item" data-pick-aspect="9:16"><span class="nav-item-title">9:16 · 竖屏短视频 / Reels</span></button>
    <button class="nav-item" data-pick-aspect="1:1"><span class="nav-item-title">1:1 · 正方形海报 / 摘要</span></button>
    <button class="nav-item" data-pick-aspect="4:5"><span class="nav-item-title">4:5 · 社交长图 / 资讯</span></button>
  </div>

  <!-- Drawer Backdrop -->
  <div class="drawer-backdrop" id="drawer-backdrop"></div>

  <!-- Drawer 1: 36-Template Visual Gallery + 2026 Trending Works + 7 Industry Packs -->
  <section class="drawer wide" id="drawer-gallery" aria-label="视觉风格画廊与设计系统">
    <div class="drawer-head">
      <div>
        <h3 class="drawer-title" id="gallery-title">风格与模板</h3>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        <button class="icon-btn" data-close-drawer aria-label="关闭" title="关闭画廊 (ESC)">
          <svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"></path></svg>
        </button>
      </div>
    </div>
    <div class="drawer-body">
      <div class="segmented-tabs" id="gallery-mode-tabs">
        <button class="seg-tab active" data-gallery-tab="templates">全部模板（<span id="gallery-total-badge">36</span>）</button>
        <button class="seg-tab" data-gallery-tab="radar">近期新闻（<span id="radar-total-badge">0</span>）</button>
        <button class="seg-tab" data-gallery-tab="trending">示例作品（<span id="trending-total-badge">6</span>）</button>
        <button class="seg-tab" data-gallery-tab="packs">行业套件（<span id="packs-total-badge">7</span>）</button>
      </div>

      <!-- Tab 1: All 36 Visual Templates -->
      <div id="gallery-panel-templates">
        <div class="filter-bar">
          <input class="search-input" id="gallery-search" placeholder="搜索风格关键词（如：苹果便当盒、黄黑大字报、备忘录、莫兰迪、液态玻璃、Risograph、PPT、短视频）…" />
          <div class="chip-row" id="gallery-category-chips">
            <button class="filter-chip active" data-cat="">全部</button>
            <button class="filter-chip" data-cat="xiaohongshu">小红书爆款</button>
            <button class="filter-chip" data-cat="presentation">发布会 / PPT</button>
            <button class="filter-chip" data-cat="wechat">公众号长文</button>
            <button class="filter-chip" data-cat="short-video">竖屏短视频</button>
            <button class="filter-chip" data-cat="linkedin">欧美 / 孔版海报</button>
            <button class="filter-chip" data-cat="education">教育备课</button>
            <button class="filter-chip" data-cat="zukai">日本图解</button>
            <button class="filter-chip" data-cat="cardnews">韩国卡片</button>
          </div>
        </div>
        <div class="gallery-grid" id="gallery-template-grid"></div>
      </div>

      <!-- Tab 2: 2026 Current-News Showcase Works -->
      <div id="gallery-panel-trending" style="display:none;">
        <p style="margin:0 0 14px;font-size:12.5px;color:var(--ink-secondary);line-height:1.55;">
          结合 2026 最新 AI Agent、开源大模型、具身智能与创作者工作流热点制作的真实高质量范例。点击<strong>「导入为我的作品」</strong>即可直接编辑，或点击<strong>「套用同款风格」</strong>瞬间迁移到你的当前文稿。
        </p>
        <div class="gallery-grid" id="gallery-trending-grid"></div>
      </div>

      <!-- Tab 3: 7 Industry Packs -->
      <div id="gallery-panel-packs" style="display:none;">
        <div class="pack-strip" id="gallery-pack-strip"></div>
      </div>

      <!-- Tab 4: Live Inspiration Radar (实时灵感雷达) -->
      <div id="gallery-panel-radar" style="display:none;">
        <div class="filter-bar" style="margin-bottom:14px;">
          <div class="chip-row" id="radar-category-chips">
            <button class="filter-chip active" data-radar-cat="all">近期新闻</button>
            <button class="filter-chip" data-radar-cat="real-discussion">社区讨论</button>
            <button class="filter-chip" data-radar-cat="dev">新开源项目</button>
            <button class="filter-chip" data-radar-cat="x">X</button>
          </div>
          <select id="radar-language" aria-label="推荐语言" class="search-input">
            <option value="zh-CN">中文优先</option>
            <option value="all">全部语言</option>
          </select>
          <button class="btn btn-sm" id="btn-refresh-radar">刷新</button>
          <a class="btn btn-sm" href="https://x.com/" target="_blank" rel="noopener noreferrer">打开 X</a>
          <span id="radar-status" class="delivery-note" role="status"></span>
        </div>
        <div class="radar-grid" id="gallery-radar-grid"></div>
      </div>
    </div>
  </section>

  <!-- Modal 1: Command Palette (⌘K) -->
  <div class="modal-backdrop" id="modal-cmdk" role="dialog" aria-modal="true" aria-label="快捷命令面板">
    <div class="cmdk-box">
      <input class="cmdk-input" id="cmdk-input" placeholder="输入命令、切换风格、调整外观或打开功能…" autocomplete="off" />
      <div class="cmdk-list" id="cmdk-list"></div>
    </div>
  </div>

  <!-- Modal 2: Custom New Deck Modal (Zero window.prompt!) -->
  <div class="modal-backdrop" id="modal-new-deck" role="dialog" aria-modal="true" aria-labelledby="title-new-deck">
    <div class="dialog-box">
      <div class="drawer-head">
        <div>
          <h3 class="drawer-title" id="title-new-deck">新建创作作品</h3>
          <p class="drawer-sub">选一个顺手的起步风格，马上在舞台上直接微调与大纲推演</p>
        </div>
        <button class="icon-btn" data-close-modal aria-label="关闭">
          <svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"></path></svg>
        </button>
      </div>
      <div class="drawer-body">
        <label class="field-label" for="new-deck-title">作品标题</label>
        <input class="search-input" id="new-deck-title" placeholder="例如：2026 个人创作者工作流全拆解" />

        <label class="field-label">起步视觉风格</label>
        <div class="preset-grid" id="new-deck-style-grid">
          <button type="button" class="preset-option active" data-new-tpl="xhs-bold-headline">
            <strong>小红书 · 黄黑大字报 (3:4)</strong>
            <span>高点击爆款封面与干货卡片</span>
          </button>
          <button type="button" class="preset-option" data-new-tpl="apple-bento-launch">
            <strong>苹果发布会 · 便当盒 (16:9)</strong>
            <span>产品发布与可编辑 PPTX 演示</span>
          </button>
          <button type="button" class="preset-option" data-new-tpl="xhs-apple-notes">
            <strong>苹果备忘录 · 真诚手记 (3:4)</strong>
            <span>极高完读率的自然手记质感</span>
          </button>
          <button type="button" class="preset-option" data-new-tpl="wechat-deep-report">
            <strong>公众号 · 深度科技研报 (3:4)</strong>
            <span>深蓝金抬头专业深度长文</span>
          </button>
          <button type="button" class="preset-option" data-new-tpl="poster-risograph">
            <strong>Risograph 孔版印刷海报 (4:5)</strong>
            <span>复古双色印刷潮流视觉海报</span>
          </button>
          <button type="button" class="preset-option" data-new-tpl="video-podcast-wave">
            <strong>播客金句声波短片 (9:16)</strong>
            <span>自带声波视觉与竖屏安全字幕区</span>
          </button>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
          <button class="btn" data-close-modal>取消</button>
          <button class="btn btn-primary" id="btn-confirm-new-deck">立即创建并打开舞台</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 3: Create Workspace Dialog -->
  <div class="modal-backdrop" id="modal-new-workspace" role="dialog" aria-modal="true" aria-labelledby="title-new-workspace">
    <div class="dialog-box">
      <div class="drawer-head">
        <div>
          <h3 class="drawer-title" id="title-new-workspace">新建端到端创作工作区</h3>
          <p class="drawer-sub">将在独立文件夹内实体预设 7 大闭环 Skill，零软链接、零全局污染</p>
        </div>
        <button class="icon-btn" data-close-modal aria-label="关闭">
          <svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"></path></svg>
        </button>
      </div>
      <div class="drawer-body">
        <label class="field-label" for="new-ws-name">工作区名称</label>
        <input class="search-input" id="new-ws-name" placeholder="例如：2026 新品发布会全案" />

        <label class="field-label" for="new-ws-dir">本地存储路径（可选，留空自动创建在默认工作区目录）</label>
        <div style="display:flex;gap:6px;">
          <input class="search-input" id="new-ws-dir" placeholder="自动在当前工作区同级创建文件夹" />
          <button class="btn" id="btn-pick-new-ws-dir">选择…</button>
        </div>

        <label class="field-label">选择工作区场景预设</label>
        <div class="preset-grid" id="scenario-preset-grid">
          <button type="button" class="preset-option active" data-scenario="creator-growth">
            <strong>自媒体增长专栏</strong>
            <span>小红书 + 公众号爆款闭环与去 AI 味规范</span>
          </button>
          <button type="button" class="preset-option" data-scenario="product-launch">
            <strong>产品发布全案</strong>
            <span>图文首发 + 苹果便当盒 PPT + 60 秒短片</span>
          </button>
          <button type="button" class="preset-option" data-scenario="executive-ppt">
            <strong>高管战略汇报</strong>
            <span>16:9 咨询矩阵与可编辑 PPTX 交付</span>
          </button>
          <button type="button" class="preset-option" data-scenario="educator-course">
            <strong>课程教研备课</strong>
            <span>双语知识闪卡与结构化课堂导学卡</span>
          </button>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px;">
          <button class="btn" data-close-modal>取消</button>
          <button class="btn btn-primary" id="btn-confirm-new-workspace">创建并初始化预设 Skill</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 4: Custom Open Local Workspace Dialog (Zero window.prompt!) -->
  <div class="modal-backdrop" id="modal-open-workspace" role="dialog" aria-modal="true" aria-labelledby="title-open-workspace">
    <div class="dialog-box">
      <div class="drawer-head">
        <div>
          <h3 class="drawer-title" id="title-open-workspace">打开本地文件夹作为工作区</h3>
          <p class="drawer-sub">仅在该文件夹内写入工作区预设，绝不触碰你电脑里的其他项目</p>
        </div>
        <button class="icon-btn" data-close-modal aria-label="关闭">
          <svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"></path></svg>
        </button>
      </div>
      <div class="drawer-body">
        <label class="field-label" for="open-ws-dir">工作区文件夹路径</label>
        <div style="display:flex;gap:6px;">
          <input class="search-input" id="open-ws-dir" placeholder="~/AimakeWorkspaces/my-creator-space" />
          <button class="btn" id="btn-pick-open-ws-dir">浏览…</button>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">
          <button class="btn" data-close-modal>取消</button>
          <button class="btn btn-primary" id="btn-confirm-open-workspace">打开工作区</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 5: Workspace Preset Skills Inspector -->
  <div class="modal-backdrop" id="modal-skills" role="dialog" aria-modal="true" aria-labelledby="title-skills">
    <div class="dialog-box" style="width:600px;">
      <div class="drawer-head">
        <div>
          <h3 class="drawer-title" id="title-skills">工作区实体预设 Skill（零全局污染）</h3>
          <p class="drawer-sub">存放于当前工作区 .agents/skills/ 与 .claude/skills/，升级不覆盖你的手工定制</p>
        </div>
        <button class="icon-btn" data-close-modal aria-label="关闭">
          <svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"></path></svg>
        </button>
      </div>
      <div class="drawer-body">
        <div id="skills-inspector-list"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;">
          <span style="font-size:11.5px;color:var(--ink-muted);" id="skills-zero-symlink-note">0 软链接 · 零全局污染</span>
          <button class="btn btn-primary btn-sm" id="btn-resync-skills">安全同步预设 Skill</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Drag & Drop File Intake Glass Overlay -->
  <div class="drop-overlay" id="drop-overlay">
    <div class="drop-card">
      <strong>松开即可存入当前工作区素材箱</strong>
      <span>支持 Markdown / TXT / 文本笔记，自动保存到 sources/ 并沉淀为知识卡片</span>
    </div>
  </div>

  <div id="toast" role="status" aria-live="polite"></div>
`;
