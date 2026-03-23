# Obsidian Project Archiver

一键将 `Projects/` 中的文件或目录归档到 `Archive/`，适用于 PARA 笔记管理方法。

## 功能

- **归档文件**：`Projects/A/B.md` → `Archive/A/B.md`，保留相对路径
- **归档目录**：右键点击目录，整个目录迁移到 `Archive/`
- **撤销归档**：支持撤销上次操作，文件移回原位
- **自动清理**：归档后自动删除空的源目录
- **双链安全**：使用 Obsidian 原生 API，所有 `[[wikilinks]]` 自动更新

## 使用方式

| 方式 | 说明 |
|---|---|
| 命令面板 `Cmd/Ctrl+P` → "归档到 Archive" | 归档当前打开的文件 |
| 左侧栏归档图标 | 归档当前打开的文件 |
| 文件树右键 → "归档到 Archive" | 归档选中的文件或目录 |
| 命令面板 → "撤销上次归档" | 还原上次归档操作 |

## 安装

### 手动安装

1. 下载 `main.js` 和 `manifest.json`
2. 在 Vault 的 `.obsidian/plugins/` 下创建 `project-archiver` 目录
3. 将文件放入该目录
4. 重启 Obsidian，在设置中启用插件

## 适用场景

使用 PARA 方法管理笔记时，项目完成后需要从 `Projects/` 归档到 `Archive/`。本插件省去手动移动文件和目录的麻烦。

## License

MIT
