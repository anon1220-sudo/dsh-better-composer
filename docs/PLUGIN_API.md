# 更好的对话框 · 插件接入接口（API v1）

从 **2.0.0** 起，「更好的对话框」在客户端 Cordis 上下文提供一个只读的公共注册表：
`ctx.betterComposer`。其它 DSH 客户端插件可以声明一个**插槽位置规则**，或为一个已经进入工具菜单的插件注册**适配器**，而无需修改本插件，也无需复制按钮或读取其它插件的内部 DOM。

接口版本号是 `api.apiVersion === 1`。接口是纯客户端、进程内的；不新增宿主服务、RPC 或网络请求。

> 注意：`conversation.input.left` / `permission` / `model` 是收纳逻辑的锚点，当前固定为 `fold` / `keep` / `keep`，不能覆盖。

## 1. 在插件里声明注入

插件需要先等待服务就绪。在客户端入口的 `inject` 中加入 `betterComposer`（同时保留自己实际使用的服务）：

```js
export const inject = ['slots', 'locale', 'betterComposer']

export function apply(ctx) {
  ctx.effect(() => ctx.betterComposer.registerAdapter({
    id: 'my-plugin.layout',
    plugin: 'my-plugin',
    description: '让我的工具条在菜单中按正常文档流换行',
    setup({ box, items, observe }) {
      const fit = () => {
        for (const row of items('.my-toolbar-row')) row.style.whiteSpace = 'normal'
      }
      observe(fit)
      return () => {
        for (const row of box.querySelectorAll('.my-toolbar-row')) row.style.whiteSpace = ''
      }
    },
  }))
}
```

`ctx.effect` 的回调返回 disposer：注册动作返回的取消函数，或上面示例中的清理函数。插件卸载时，插槽规则和适配器都会自动移除，菜单随之恢复原布局。

## 2. 注册插槽位置规则

```js
ctx.betterComposer.registerSlot({
  id: 'my-plugin.toolbar',        // 必填，2–80 个字母/数字/._:-，全局唯一
  slot: 'conversation.input.my-tools', // 必填，必须是 conversation.input.* 插槽
  mode: 'fold',                   // 'fold' 收纳进菜单；'keep' 留在输入框工具栏
  priority: 10,                  // 可选，默认 0；数值越大越优先
})
```

返回值是幂等的取消函数；重复调用不会误删后来注册的同名条目。

- 只影响**输入框工具栏（`.tools`）直接子级**的 `[data-slot]` 插槽。嵌套在其它控件内部的插槽属于其父组件，仍留在父控件内。
- 同一个插槽同时有多条规则时，取 `priority` 最大者；优先级相同取后注册者。
- `conversation.input.permission`、`conversation.input.model` 永远保留（`keep`），`conversation.input.left` 是入口锚点，始终收纳。
- 规则变化会即时生效，无需刷新页面。菜单若正打开，会先归还旧内容，再按新规则重新借用。
- 原生控件（添加、权限、模型、发送/停止、底部统计）从不被此接口移动。

## 3. 注册适配器

`fold` 只是整组借用宿主原生插槽，并不会复制或重写其中的插件。对于**在窄菜单里需要额外布局处理**的插件，可注册适配器：

```js
ctx.betterComposer.registerAdapter({
  id: 'my-plugin.layout',         // 必填，2–80 个字符，全局唯一
  plugin: 'my-plugin',            // 可选，来源包名（仅展示）
  description: '...',             // 可选，设置页展示
  css: '.my-row { min-width: 0 }', // 可选，<200 KB；菜单打开时存在，关闭时移除
  setup({ box, items, observe }) { // 可选，每次打开菜单时运行
    observe(() => { /* 重新应用布局 */ }) // 节点新增时再次调用；会立即调用一次
    return () => { /* 可选的清理函数 */ }
  },
})
```

传递给 `setup` 的对象：

| 字段 | 含义 |
| --- | --- |
| `box` | 当前菜单面板元素（`.bc-panel`） |
| `items(selector)` | 在 `box` 内查询元素，返回数组 |
| `observe(fn)` | 注册“面板内新增节点”回调；立即调用一次，可多次注册 |

`setup` 返回的函数在菜单关闭、布局重建、规则变化或插件卸载时执行。若某个适配器抛错，本插件只记录警告并继续运行其它适配器，不会让工具栏失去响应。

**约定**

- 适配器只应修改自己插件在菜单内的元素；请保留原插件的点击事件、状态、弹窗和键盘行为。
- 不提供任意排序/移动按钮的接口。需要改变哪些插槽进入菜单，用插槽位置规则；需要让菜单内自己的内容更合适，用适配器。
- `css` 是全局样式，请自行加前缀（例如 `.bc-bin .my-row`）。它在菜单打开期间挂载，关闭后卸载。不要用 `!important` 覆盖无关插件。
- `setup` 只处理结构/样式，不要发网络请求，也不要依赖其它插件的私有 store。
- 当前内置 `builtin.git` 适配器是参考实现：它只为 Git 分支选择器补上按层级封顶的缩进变量，不改 Git 的交互。

## 4. 主题与毛玻璃协作

启用“统一毛玻璃”后，本插件在文档根元素上设置 `data-bc-glass="on"`，禁用或卸载时移除。它当前统一了：

- 工具面板 `.bc-panel`
- 提问引导的卡片 `.dshpf-pop`（只覆盖背景、边框、阴影和模糊，不改尺寸、定位、滚动和交互）

其它插件若要使用同一开关，可以给自己的弹层加类似规则（请只作用于自己的选择器）：

```css
html[data-bc-glass="on"] .my-popover {
  background: var(--dsw-alias-bg-base);
}
```

颜色来自 DSH 的 `--dsw-alias-*` 主题变量。不支持背景模糊、`color-mix`、系统“减少透明度”或强制颜色模式时，本插件退回纯色。是否启用由设置页控制，不需要也不应修改其它插件的设置。

## 5. 调试与查看

- 在浏览器控制台或自己的客户端代码里调用 `ctx.betterComposer.inspect()`：返回 `{ apiVersion, slots, adapters }`，其中 `adapters` 里的 `setup` 会替换为布尔值 `setup`，并附带 `cssBytes`，不会暴露函数。
- 打开「设置 → 更好的对话框」可查看当前发现的工具插槽数量、已注册规则与适配器列表。
- 注册表按插件实例隔离；不要缓存另一个页面的 `ctx`。

## 6. 限制与版本策略

- 这是**面向本插件菜单内部**的兼容接口，不是 DSH 官方 API。它依赖 DSH 当前输入框的 `[data-slot]` / 工具栏 DOM 结构；DSH 大版本升级后可能需要随本插件更新。
- `apiVersion` 目前为 `1`。只做向后兼容扩展；不兼容变化会提升主版本号。
- 此接口不会把不在 `conversation.input.*` 工具栏内的控件搬进菜单，也不会接管第三方自己的独立浮层、文件选择器或尚未进入 DOM 的内容。
- 输入框插件的加载顺序由 Cordis 的 `inject` 保证；若本插件被禁用，依赖 `betterComposer` 的插件应等待或被禁用，本插件不会反向加载它们。

## 7. 参考实现与测试

- `api.d.ts` 给出接口的 TypeScript 形状。
- `test.mjs` 覆盖注册、优先级、锁定插槽、幂等清理、偏好持久化和 Git 适配器。
- 内置适配器位于 `client.js` 的 `gitAdapter()`，可对照它的最小写法。
