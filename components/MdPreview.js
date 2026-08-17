/**
 * MdPreview.js - Markdown 实时预览
 */
(function () {
  window.MdPreview = {
    name: 'MdPreview',
    data() { return { input: '# Hello\n\n这是一个 **Markdown** 预览。\n\n- 列表项 1\n- 列表项 2\n\n```js\nconsole.log("hi");\n```' }; },
    computed: {
      html() { return marked.parse(this.input, { breaks: true }); }
    },
    methods: {
      clear() { this.input = ''; },
      copy() { Toolbox.copy(this.html); },
    },
    template: `
      <div class="main">
        <div class="block">
          <label>Markdown 输入</label>
          <textarea v-model="input" style="min-height:400px;" placeholder="输入 Markdown..."></textarea>
          <div class="btns"><button @click="clear" class="secondary">清空</button></div>
        </div>
        <div class="block">
          <label>预览</label>
          <div class="output output-html" style="min-height:400px;" v-html="html"></div>
          <div class="btns"><button @click="copy">复制 HTML</button></div>
        </div>
      </div>
    `
  };
})();
