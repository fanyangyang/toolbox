/**
 * MdPreview.js - Markdown 编辑 / 预览 (基于 markdown-it,轻量、离线可用)
 * 左编辑 / 右实时预览;导出 Markdown / HTML(零依赖)/ PDF(矢量,pdfmake 懒加载)
 * 支持导入单文件 / 目录批量切换
 */
(function () {
  const MD_EXT = /\.(md|markdown|mdown|mkd|mdx)$/i;
  // PDF 相关资源(懒加载,仅首次点下载时拉取)
  const PDFMAKE_JS = 'https://unpkg.com/pdfmake@0.3.11/build/pdfmake.min.js';
  const HTML2PM_JS = 'https://unpkg.com/html-to-pdfmake@2.5.34/browser.js';
  const CN_FONT = 'https://cdn.jsdelivr.net/gh/adobe-fonts/source-han-sans@release/SubsetOTF/CN/SourceHanSansCN-Regular.otf';
  const DEFAULT_MD = '# Hello\n\n这是一个 **Markdown** 编辑器(基于 markdown-it,离线可用)。\n\n- 左侧编辑,右侧实时预览\n- 导出 Markdown / HTML(零依赖)\n- 下载矢量 PDF(文字可选、无浏览器页眉)\n\n```js\nconsole.log("hi");\n```\n\n| 特性 | 支持 |\n| --- | --- |\n| 表格 | ✅ |\n| 代码高亮 | 基础 |';

  // markdown-it 实例(全组件共享一个即可)
  const md = window.markdownit({ html: false, linkify: true, breaks: true, typographer: true });

  // 动态注入脚本(带缓存)
  const loadedScripts = {};
  function loadScript(src) {
    if (loadedScripts[src]) return loadedScripts[src];
    loadedScripts[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('脚本加载失败: ' + src));
      document.head.appendChild(s);
    });
    return loadedScripts[src];
  }

  let fontReady = null; // 字体注册 Promise 缓存
  async function ensurePdfLibs() {
    await Promise.all([loadScript(PDFMAKE_JS), loadScript(HTML2PM_JS)]);
    if (!fontReady) {
      fontReady = (async () => {
        const buf = await (await fetch(CN_FONT)).arrayBuffer();
        // ArrayBuffer -> base64(分块避免栈溢出)
        const bytes = new Uint8Array(buf);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 0x8000) {
          bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
        }
        const b64 = btoa(bin);
        const pm = window.pdfMake;
        // pdfmake 0.3.x:必须用 addVirtualFileSystem/addFonts,不能直接赋值 pm.vfs/pm.fonts
        pm.addVirtualFileSystem({ 'SourceHanSansCN.otf': b64 });
        pm.addFonts({
          han: { normal: 'SourceHanSansCN.otf', bold: 'SourceHanSansCN.otf', italics: 'SourceHanSansCN.otf', bolditalics: 'SourceHanSansCN.otf' },
        });
      })();
    }
    await fontReady;
  }

  // 触发浏览器下载
  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  window.MdPreview = {
    name: 'MdPreview',
    data() {
      return {
        input: DEFAULT_MD,
        files: [],       // 目录导入 [{ name, path, content }]
        activeIdx: -1,
        exporting: false, // PDF 生成中
      };
    },
    computed: {
      html() { return md.render(this.input); },
    },
    methods: {
      clear() { this.input = ''; this.activeIdx = -1; },
      pickFile() { this.$refs.fileInput.click(); },
      pickDir() { this.$refs.dirInput.click(); },

      async onFile(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          this.input = await file.text();
          this.files = [];
          this.activeIdx = -1;
          Toolbox.toast(`已导入 ${file.name}`);
        } catch (err) { Toolbox.toast('文件读取失败', 'error'); }
        e.target.value = '';
      },

      async onDir(e) {
        const all = Array.from(e.target.files || []);
        const mdFiles = all.filter(f => MD_EXT.test(f.name));
        if (!mdFiles.length) {
          Toolbox.toast('目录内未找到 Markdown 文件', 'error');
          e.target.value = '';
          return;
        }
        try {
          const list = await Promise.all(mdFiles.map(async f => ({
            name: f.name,
            path: f.webkitRelativePath || f.name,
            content: await f.text(),
          })));
          list.sort((a, b) => a.path.localeCompare(b.path));
          this.files = list;
          this.select(0);
          Toolbox.toast(`已导入 ${list.length} 个文件`);
        } catch (err) { Toolbox.toast('目录读取失败', 'error'); }
        e.target.value = '';
      },

      select(idx) {
        this.activeIdx = idx;
        this.input = this.files[idx].content;
      },

      copyHtml() { Toolbox.copy(this.html); },
      exportMd() { downloadBlob(this.input, 'document.md', 'text/markdown;charset=utf-8'); },
      exportHtml() {
        const doc = `<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="UTF-8">\n<title>Markdown Export</title>\n</head>\n<body>\n${this.html}\n</body>\n</html>`;
        downloadBlob(doc, 'document.html', 'text/html;charset=utf-8');
      },

      // 下载矢量 PDF(pdfmake):文字可选、无浏览器页眉
      async exportPdf() {
        if (this.exporting) return;
        this.exporting = true;
        try {
          Toolbox.toast('正在准备 PDF(首次需下载中文字体)…');
          await ensurePdfLibs();
          const content = window.htmlToPdfmake(this.html, { window });
          window.pdfMake.createPdf({
            defaultStyle: { font: 'han', fontSize: 11, lineHeight: 1.4 },
            pageMargins: [40, 40, 40, 40],
            content,
          }).download('document.pdf');
          Toolbox.toast('PDF 已生成');
        } catch (err) {
          Toolbox.toast('PDF 生成失败: ' + ((err && err.message) || err), 'error');
        } finally {
          this.exporting = false;
        }
      },
    },
    template: `
      <div class="main">
        <div class="block">
          <label>Markdown 输入</label>
          <div class="btns" style="margin-bottom:8px;">
            <button @click="pickFile" class="secondary">导入文件</button>
            <button @click="pickDir" class="secondary">导入目录</button>
            <button @click="clear" class="secondary">清空</button>
          </div>
          <input ref="fileInput" type="file" accept=".md,.markdown,.mdown,.mkd,.mdx,.txt" @change="onFile" style="display:none;">
          <input ref="dirInput" type="file" webkitdirectory directory multiple @change="onDir" style="display:none;">
          <ul v-if="files.length" class="md-file-list">
            <li v-for="(f, i) in files" :key="f.path" :class="{ active: i === activeIdx }" @click="select(i)" :title="f.path">
              {{ f.path }}
            </li>
          </ul>
          <textarea v-model="input" style="min-height:420px;" placeholder="输入 Markdown,或从上方导入文件 / 目录..."></textarea>
        </div>
        <div class="block">
          <label>预览</label>
          <div class="output output-html" style="min-height:420px;" v-html="html"></div>
          <div class="btns">
            <button @click="exportMd" class="secondary">导出 MD</button>
            <button @click="exportHtml" class="secondary">导出 HTML</button>
            <button @click="copyHtml" class="secondary">复制 HTML</button>
            <button @click="exportPdf" :disabled="exporting">{{ exporting ? '生成中…' : '下载 PDF' }}</button>
          </div>
        </div>
      </div>
    `,
  };
})();
