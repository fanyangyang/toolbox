/**
 * RegexTester.js - 正则表达式测试
 */
(function () {
  window.RegexTester = {
    name: 'RegexTester',
    data() {
      return { pattern: '', flags: 'g', testStr: '', matches: [], error: '' };
    },
    methods: {
      test() {
        this.error = '';
        this.matches = [];
        if (!this.pattern || !this.testStr) return;
        try {
          const re = new RegExp(this.pattern, this.flags);
          if (this.flags.includes('g')) {
            let m;
            while ((m = re.exec(this.testStr)) !== null) {
              this.matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
              if (m.index === re.lastIndex) re.lastIndex++;
            }
          } else {
            const m = re.exec(this.testStr);
            if (m) this.matches.push({ match: m[0], index: m.index, groups: m.slice(1) });
          }
        } catch (e) { this.error = e.message; }
      },
      copyMatch(m) { Toolbox.copy(m); },
    },
    mounted() { const d = Toolbox.debounce(function () { this.test(); }, 400); this.$watch('pattern', () => d.call(this)); this.$watch('flags', () => d.call(this)); this.$watch('testStr', () => d.call(this)); },
    template: `
      <div>
        <div class="block" style="margin-bottom:16px;">
          <label>正则表达式</label>
          <div class="info-row">
            <span class="info-label">/</span>
            <input type="text" v-model="pattern" placeholder="\\d+" style="flex:1;">
            <span class="info-label">/</span>
            <input type="text" v-model="flags" placeholder="g" style="width:80px;">
          </div>
          <label>测试字符串</label>
          <textarea v-model="testStr" placeholder="输入要匹配的文本..." style="min-height:160px;"></textarea>
          <div v-if="error" class="error">⚠ {{ error }}</div>
        </div>
        <div class="block">
          <label>匹配结果 ({{ matches.length }} 个)</label>
          <div class="output">
            <div v-if="!matches.length" style="color:#888;">无匹配</div>
            <div v-for="(m, i) in matches" :key="i" style="margin-bottom:12px;border-bottom:1px solid #eee;padding-bottom:8px;">
              <div><strong>匹配 {{ i+1 }}:</strong> <code>{{ m.match }}</code> <span style="color:#888;">@ index {{ m.index }}</span></div>
              <div v-if="m.groups.length">分组: <code v-for="(g, j) in m.groups" :key="j">{{ g }}</code></div>
              <button style="margin-top:4px;" @click="copyMatch(m.match)">复制</button>
            </div>
          </div>
        </div>
      </div>
    `
  };
})();
