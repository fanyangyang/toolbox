/**
 * JsonTreeView.js - 自定义 JSON 树形展开/折叠组件
 * 支持按节点折叠，支持一键展开/折叠指定层级
 */
(function () {

  // Recursive tree node component
  const JsonNode = {
    name: 'JsonNode',
    props: {
      nodeKey: { default: null },
      value: { required: true },
      depth: { type: Number, default: 0 },
      collapseDepth: { type: Number, default: null }, // null = no auto-collapse
    },
    data() {
      return {
        collapsed: false,
      };
    },
    watch: {
      collapseDepth(val) {
        if (val === null) return;
        if (this.isComplex) this.collapsed = this.depth >= val;
      }
    },
    computed: {
      isComplex() { return this.value !== null && typeof this.value === 'object'; },
      isArray() { return Array.isArray(this.value); },
      keys() { return this.isComplex ? Object.keys(this.value) : []; },
      preview() {
        if (!this.isComplex) return '';
        const len = this.keys.length;
        const bracket = this.isArray ? ['[', ']'] : ['{', '}'];
        if (len === 0) return bracket[0] + bracket[1];
        return bracket[0] + ' ' + len + (this.isArray ? ' items' : ' keys') + ' … ' + bracket[1];
      },
      valueClass() {
        if (this.value === null) return 'jt-null';
        if (typeof this.value === 'boolean') return 'jt-bool';
        if (typeof this.value === 'number') return 'jt-num';
        if (typeof this.value === 'string') return 'jt-str';
        return '';
      },
      displayValue() {
        if (this.value === null) return 'null';
        if (typeof this.value === 'string') return '"' + this.value + '"';
        return String(this.value);
      },
    },
    methods: {
      toggle() { if (this.isComplex) this.collapsed = !this.collapsed; },
    },
    template: `
      <div class="jt-node" :style="{ paddingLeft: depth ? '16px' : '0' }">
        <span v-if="isComplex">
          <span class="jt-toggle" @click="toggle">{{ collapsed ? '▶' : '▼' }}</span>
          <span v-if="nodeKey !== null" class="jt-key">"{{ nodeKey }}"<span class="jt-colon">: </span></span>
          <span v-if="collapsed" class="jt-preview" @click="toggle">{{ preview }}</span>
          <span v-else class="jt-bracket">{{ isArray ? '[' : '{' }}</span>
          <template v-if="!collapsed">
            <JsonNode v-for="(_, k) in (isArray ? value : value)" :key="k"
              :nodeKey="isArray ? null : k" :value="value[k]"
              :depth="depth + 1" :collapseDepth="collapseDepth" />
            <span class="jt-bracket" style="display:block;">{{ isArray ? ']' : '}' }}</span>
          </template>
        </span>
        <span v-else>
          <span v-if="nodeKey !== null" class="jt-key">"{{ nodeKey }}"<span class="jt-colon">: </span></span>
          <span :class="valueClass">{{ displayValue }}</span>
        </span>
      </div>
    `
  };
  JsonNode.components = { JsonNode };

  // Container with collapse-level controls
  window.JsonTreeView = {
    name: 'JsonTreeView',
    components: { JsonNode },
    props: { json: { type: [Object, Array], required: true } },
    data() { return { collapseDepth: null }; },
    methods: {
      setDepth(d) { this.collapseDepth = d; this.$nextTick(() => { this.collapseDepth = null; }); },
      expandAll() { this.setDepth(9999); },
      collapseAll() { this.setDepth(0); },
    },
    template: `
      <div>
        <div class="jt-toolbar">
          <button class="secondary" style="padding:3px 10px;font-size:0.82rem;" @click="expandAll">全部展开</button>
          <button class="secondary" style="padding:3px 10px;font-size:0.82rem;" @click="collapseAll">全部折叠</button>
          <button class="secondary" style="padding:3px 10px;font-size:0.82rem;" @click="setDepth(0)">折叠到一级</button>
          <button class="secondary" style="padding:3px 10px;font-size:0.82rem;" @click="setDepth(1)">折叠到二级</button>
          <button class="secondary" style="padding:3px 10px;font-size:0.82rem;" @click="setDepth(2)">折叠到三级</button>
        </div>
        <div class="jt-root">
          <JsonNode :value="json" :depth="0" :collapseDepth="collapseDepth" />
        </div>
      </div>
    `
  };
})();
