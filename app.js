/**
 * app.js - Toolbox root Vue app
 */
window.addEventListener('DOMContentLoaded', function () {
  const { createApp } = Vue;

  const categories = [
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

  const allComps = {};
  categories.forEach(c => c.tools.forEach(t => { allComps[t.comp] = window[t.comp]; }));

  createApp({
    components: allComps,
    data() {
      return {
        categories,
        activeCat: 'format',
        activeTool: 'json-format',
      };
    },
    computed: {
      currentTools() {
        const cat = this.categories.find(c => c.key === this.activeCat);
        return cat ? cat.tools : [];
      },
      currentComp() {
        const tool = this.currentTools.find(t => t.key === this.activeTool);
        return tool ? tool.comp : null;
      }
    },
    methods: {
      selectCat(key) {
        this.activeCat = key;
        this.activeTool = this.currentTools[0].key;
      },
      selectTool(key) { this.activeTool = key; },
    },
    template: `
      <div class="container">
        <div class="header">
          <h1>🦞 Toolbox</h1>
          <div class="links">
            <a href="https://github.com/fanyangyang/toolbox" target="_blank">GitHub</a>
          </div>
        </div>
        <div class="desc">纯前端工具箱 · 离线可用 · 数据不离开浏览器</div>
        <div class="cat-tabs">
          <div v-for="c in categories" :key="c.key"
               class="cat-tab" :class="{active: activeCat === c.key}"
               @click="selectCat(c.key)">{{ c.name }}</div>
        </div>
        <div class="tool-tabs">
          <div v-for="t in currentTools" :key="t.key"
               class="tool-tab" :class="{active: activeTool === t.key}"
               @click="selectTool(t.key)">{{ t.name }}</div>
        </div>
        <component :is="currentComp" v-if="currentComp" />
        <div class="footer">
          🦞 Toolbox · <a href="https://github.com/fanyangyang/toolbox" target="_blank">源码</a> · 纯前端，无后端
        </div>
      </div>
    `
  }).mount('#app');
});
