/**
 * CodeTreeView.js - 通用代码树形折叠组件
 * 支持任意层级折叠/展开，支持 JSON/XML/HTML/CSS/SQL/YAML
 *
 * 通用树节点格式:
 * { name: string|null, value: string|null, children: [TreeNode]|null, meta: string, type: string }
 */
(function () {

  const TreeNode = {
    name: 'TreeNode',
    props: {
      node: { type: Object, required: true },
      depth: { type: Number, default: 0 },
      collapseDepth: { type: Number, default: null },
    },
    data() { return { collapsed: false }; },
    watch: {
      collapseDepth(val) {
        if (val === null) return;
        if (this.hasChildren) this.collapsed = this.depth >= val;
      }
    },
    computed: {
      hasChildren() { return this.node.children && this.node.children.length > 0; },
      childCount() { return this.hasChildren ? this.node.children.length : 0; },
      preview() {
        if (!this.hasChildren) return '';
        return '(' + this.childCount + ' items…)';
      },
    },
    methods: {
      toggle() { if (this.hasChildren) this.collapsed = !this.collapsed; },
    },
    template: `
      <div class="ct-node" :style="{ paddingLeft: depth ? '16px' : '0' }">
        <span v-if="hasChildren" class="ct-toggle" @click="toggle">{{ collapsed ? '▶' : '▼' }}</span>
        <span v-else class="ct-toggle-placeholder"></span>
        <span v-if="node.name" class="ct-name" :class="'ct-type-' + node.type">{{ node.name }}</span>
        <span v-if="node.meta" class="ct-meta"> {{ node.meta }} </span>
        <span v-if="hasChildren && collapsed" class="ct-preview" @click="toggle">{{ preview }}</span>
        <span v-if="!hasChildren && node.value !== null" class="ct-value" :class="'ct-type-' + node.type">{{ node.value }}</span>
        <template v-if="hasChildren && !collapsed">
          <TreeNode v-for="(child, i) in node.children" :key="i"
            :node="child" :depth="depth + 1" :collapseDepth="collapseDepth" />
        </template>
      </div>
    `
  };
  TreeNode.components = { TreeNode };

  window.CodeTreeView = {
    name: 'CodeTreeView',
    components: { TreeNode },
    props: { tree: { type: Object, required: true } },
    data() { return { collapseDepth: null }; },
    methods: {
      setDepth(d) {
        this.collapseDepth = d;
        this.$nextTick(() => { this.collapseDepth = null; });
      },
      expandAll() { this.setDepth(9999); },
      collapseAll() { this.setDepth(0); },
    },
    template: `
      <div>
        <div class="ct-toolbar">
          <button class="secondary" @click="expandAll">全部展开</button>
          <button class="secondary" @click="collapseAll">全部折叠</button>
          <button class="secondary" @click="setDepth(0)">一级</button>
          <button class="secondary" @click="setDepth(1)">二级</button>
          <button class="secondary" @click="setDepth(2)">三级</button>
        </div>
        <div class="ct-root">
          <TreeNode :node="tree" :depth="0" :collapseDepth="collapseDepth" />
        </div>
      </div>
    `
  };
})();
