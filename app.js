/**
 * app.js - Toolbox root Vue app
 * Layout: collapsible left sidebar + multi-tab content area
 * Tabs keep state until page refresh
 */
window.addEventListener('DOMContentLoaded', function () {
  const { createApp, ref, computed, reactive } = Vue;

  const CATEGORIES = [
    {
      key: 'format', name: '格式化',
      tools: [
        { key: 'json-format', name: 'JSON', comp: 'JsonFormat' },
        { key: 'xml-format', name: 'XML', comp: 'XmlFormat' },
        { key: 'html-format', name: 'HTML', comp: 'HtmlFormat' },
        { key: 'css-format', name: 'CSS', comp: 'CssFormat' },
        { key: 'sql-format', name: 'SQL', comp: 'SqlFormat' },
        { key: 'yaml-format', name: 'YAML', comp: 'YamlFormat' },
      ]
    },
    {
      key: 'codec', name: '编解码',
      tools: [
        { key: 'base64', name: 'Base64', comp: 'Base64Tool' },
        { key: 'url', name: 'URL 编解码', comp: 'UrlCodec' },
        { key: 'html-entity', name: 'HTML 实体', comp: 'HtmlEntity' },
        { key: 'hex-string', name: 'Hex ↔ String', comp: 'HexString' },
        { key: 'num-convert', name: '进制转换', comp: 'NumConvert' },
        { key: 'json-yaml', name: 'JSON ↔ YAML', comp: 'JsonYaml' },
        { key: 'json-csv', name: 'JSON ↔ CSV', comp: 'JsonCsv' },
        { key: 'json-xml', name: 'JSON ↔ XML', comp: 'JsonXml' },
        { key: 'md-preview', name: 'Markdown 预览', comp: 'MdPreview' },
      ]
    },
    {
      key: 'parse', name: '解析',
      tools: [
        { key: 'jwt', name: 'JWT 解码', comp: 'JwtDecoder' },
        { key: 'regex', name: '正则测试', comp: 'RegexTester' },
        { key: 'timestamp', name: '时间戳', comp: 'TimestampTool' },
        { key: 'url-parser', name: 'URL 解析', comp: 'UrlParser' },
        { key: 'cron', name: 'Cron 解析', comp: 'CronParser' },
      ]
    },
    {
      key: 'generate', name: '生成',
      tools: [
        { key: 'qr', name: '二维码', comp: 'QrGenerator' },
        { key: 'barcode', name: '条形码', comp: 'BarcodeGen' },
        { key: 'uuid', name: 'UUID', comp: 'UuidTool' },
        { key: 'password', name: '密码生成', comp: 'PasswordGen' },
        { key: 'hash', name: 'Hash 计算', comp: 'HashTool' },
        { key: 'color', name: '颜色转换', comp: 'ColorTool' },
      ]
    },
  ];

  // Flat tool lookup
  const TOOL_MAP = {};
  CATEGORIES.forEach(c => c.tools.forEach(t => { TOOL_MAP[t.key] = t; }));

  // All component registrations
  const allComps = {};
  CATEGORIES.forEach(c => c.tools.forEach(t => { allComps[t.comp] = window[t.comp]; }));

  let tabIdSeq = 1;

  createApp({
    components: allComps,

    data() {
      return {
        categories: CATEGORIES,
        sidebarCollapsed: false,
        // which categories are open in sidebar
        openCats: { format: true, codec: true, parse: true, generate: true },
        // tabs: [{ id, toolKey, label }]
        tabs: [{ id: tabIdSeq++, toolKey: 'json-format', label: 'JSON' }],
        activeTabId: 1,
      };
    },

    computed: {
      activeTab() { return this.tabs.find(t => t.id === this.activeTabId) || null; },
    },

    methods: {
      toggleSidebar() { this.sidebarCollapsed = !this.sidebarCollapsed; },
      toggleCat(key) { this.openCats[key] = !this.openCats[key]; },

      // Open tool in new tab (always creates a new tab instance)
      openNewTab(toolKey) {
        const tool = TOOL_MAP[toolKey];
        if (!tool) return;
        const id = tabIdSeq++;
        this.tabs.push({ id, toolKey, label: tool.name });
        this.activeTabId = id;
      },

      // Click sidebar item: focus existing tab of same tool, or create one
      selectTool(toolKey) {
        const existing = this.tabs.find(t => t.toolKey === toolKey);
        if (existing) {
          this.activeTabId = existing.id;
        } else {
          this.openNewTab(toolKey);
        }
      },

      activateTab(id) { this.activeTabId = id; },

      closeTab(id) {
        const idx = this.tabs.findIndex(t => t.id === id);
        if (idx === -1) return;
        this.tabs.splice(idx, 1);
        if (this.tabs.length === 0) {
          // Always keep at least one tab
          const first = CATEGORIES[0].tools[0];
          const newId = tabIdSeq++;
          this.tabs.push({ id: newId, toolKey: first.key, label: first.name });
          this.activeTabId = newId;
        } else if (this.activeTabId === id) {
          const newIdx = Math.min(idx, this.tabs.length - 1);
          this.activeTabId = this.tabs[newIdx].id;
        }
      },

      addTab(toolKey) {
        // Called from + button — opens same tool as current tab in a new tab
        this.openNewTab(toolKey || (this.activeTab ? this.activeTab.toolKey : CATEGORIES[0].tools[0].key));
      },

      isActiveInSidebar(toolKey) { return this.activeTab && this.activeTab.toolKey === toolKey; },

      compFor(tab) { return TOOL_MAP[tab.toolKey] ? TOOL_MAP[tab.toolKey].comp : null; },
    },

    template: `
      <div id="app">
        <!-- Header -->
        <div class="app-header">
          <button class="secondary" style="padding:4px 10px;font-size:1rem;" @click="toggleSidebar" title="收起/展开菜单">☰</button>
          <h1>🦞 Toolbox</h1>
          <div class="links"><a href="https://github.com/fanyangyang/toolbox" target="_blank">GitHub</a></div>
        </div>

        <!-- Body -->
        <div class="app-body">
          <!-- Sidebar -->
          <div class="sidebar" :class="{ collapsed: sidebarCollapsed }">
            <div class="sidebar-scroll">
              <div v-for="cat in categories" :key="cat.key" class="cat-group">
                <div class="cat-header" :class="{ open: openCats[cat.key] }" @click="toggleCat(cat.key)">
                  <span>{{ cat.name }}</span>
                  <span class="arrow">▶</span>
                </div>
                <transition name="slide">
                  <div v-show="openCats[cat.key]" class="cat-items">
                    <div v-for="tool in cat.tools" :key="tool.key"
                         class="sidebar-item"
                         :class="{ active: isActiveInSidebar(tool.key) }"
                         @click="selectTool(tool.key)"
                         @dblclick="openNewTab(tool.key)"
                         :title="'单击切换 / 双击新建 Tab'">
                      {{ tool.name }}
                    </div>
                  </div>
                </transition>
              </div>
            </div>
          </div>

          <!-- Tab area -->
          <div class="tab-bar-wrap">
            <!-- Tab bar -->
            <div class="tab-bar">
              <div v-for="tab in tabs" :key="tab.id"
                   class="tab-item" :class="{ active: activeTabId === tab.id }"
                   @click="activateTab(tab.id)">
                <span>{{ tab.label }}</span>
                <span class="tab-close" @click.stop="closeTab(tab.id)" title="关闭">✕</span>
              </div>
              <div class="tab-add" @click="addTab()" title="新建同类 Tab">＋</div>
            </div>

            <!-- Tab content — keep-alive preserves state across tab switches -->
            <div class="tab-content">
              <div class="tool-wrap">
                <template v-for="tab in tabs" :key="tab.id">
                  <div v-show="activeTabId === tab.id">
                    <component :is="compFor(tab)" v-if="compFor(tab)" />
                  </div>
                </template>
              </div>
              <div class="footer">
                🦞 Toolbox · <a href="https://github.com/fanyangyang/toolbox" target="_blank">源码</a> · 纯前端，离线可用 · 单击菜单项切换，双击新建 Tab
              </div>
            </div>
          </div>
        </div>
      </div>
    `
  }).mount('#app');
});
