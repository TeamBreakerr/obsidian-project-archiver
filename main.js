const { Plugin, Notice } = require("obsidian");

class ProjectArchiverPlugin extends Plugin {
  constructor() {
    super(...arguments);
    this.undoStack = [];
  }

  async onload() {
    this.addCommand({
      id: "archive-current",
      name: "归档到 Archive",
      callback: () => this.archiveFromContextOrFile(),
    });

    this.addCommand({
      id: "undo-archive",
      name: "撤销上次归档",
      hotkeys: [{ modifiers: ["Mod"], key: "z" }],
      callback: () => this.undoLastArchive(),
    });

    this.addRibbonIcon("archive", "归档到 Archive", () => {
      this.archiveFromContextOrFile();
    });

    // Register file menu (right-click on file/folder in sidebar)
    this.registerEvent(
      this.app.workspace.on("file-menu", (menu, abstractFile) => {
        if (abstractFile.path.startsWith("Projects/")) {
          menu.addItem((item) => {
            item
              .setTitle("归档到 Archive")
              .setIcon("archive")
              .onClick(() => this.archiveTarget(abstractFile));
          });
        }
      })
    );
  }

  async archiveFromContextOrFile() {
    const file = this.app.workspace.getActiveFile();
    if (!file) {
      new Notice("没有打开的文件");
      return;
    }
    await this.archiveTarget(file);
  }

  async archiveTarget(abstractFile) {
    const srcRoot = "Projects/";
    const dstRoot = "Archive/";

    if (!abstractFile.path.startsWith(srcRoot)) {
      new Notice("目标不在 Projects/ 目录下，无法归档");
      return;
    }

    const relative = abstractFile.path.slice(srcRoot.length);

    try {
      if (abstractFile.children !== undefined) {
        // It's a folder
        const srcDir = abstractFile.path;
        const dstDir = dstRoot + relative;
        const moved = await this.moveDirectory(srcDir, dstDir);
        this.undoStack.push({ type: "directory", moves: moved });
        new Notice(`已归档目录: ${relative}`);
      } else {
        // It's a file
        const destPath = dstRoot + relative;
        const parentPath = destPath.split("/").slice(0, -1).join("/");
        if (parentPath) {
          await this.ensureFolder(parentPath);
        }
        const srcPath = abstractFile.path;
        await this.app.vault.rename(abstractFile, destPath);
        this.undoStack.push({
          type: "file",
          moves: [{ from: srcPath, to: destPath }],
        });
        await this.cleanEmptyFolders(srcPath.split("/").slice(0, -1).join("/"));
        new Notice(`已归档: ${abstractFile.name}`);
      }
    } catch (e) {
      console.error("Archive error:", e);
      new Notice("归档失败: " + e.message);
    }
  }

  async moveDirectory(srcDir, dstDir) {
    const allFiles = this.app.vault.getAllLoadedFiles();
    const files = allFiles.filter(
      (f) => f.children === undefined && f.path.startsWith(srcDir + "/")
    );

    const moves = [];
    for (const file of files) {
      const newPath = dstDir + file.path.slice(srcDir.length);
      const parentPath = newPath.split("/").slice(0, -1).join("/");
      if (parentPath) {
        await this.ensureFolder(parentPath);
      }
      moves.push({ from: file.path, to: newPath });
      await this.app.vault.rename(file, newPath);
    }

    await this.cleanEmptyFolders(srcDir);
    return moves;
  }

  async undoLastArchive() {
    if (this.undoStack.length === 0) {
      new Notice("没有可撤销的归档操作");
      return;
    }

    const last = this.undoStack.pop();
    try {
      // Reverse the moves
      for (const move of [...last.moves].reverse()) {
        const file = this.app.vault.getAbstractFileByPath(move.to);
        if (file) {
          const parentPath = move.from.split("/").slice(0, -1).join("/");
          if (parentPath) {
            await this.ensureFolder(parentPath);
          }
          await this.app.vault.rename(file, move.from);
        }
      }
      // Clean up empty archive folders
      for (const move of last.moves) {
        await this.cleanEmptyFolders(
          move.to.split("/").slice(0, -1).join("/")
        );
      }
      new Notice("已撤销归档");
    } catch (e) {
      console.error("Undo error:", e);
      new Notice("撤销失败: " + e.message);
    }
  }

  async cleanEmptyFolders(folderPath) {
    while (folderPath && folderPath.includes("/")) {
      const folder = this.app.vault.getAbstractFileByPath(folderPath);
      if (folder && folder.children !== undefined && folder.children.length === 0) {
        await this.app.vault.delete(folder);
        folderPath = folderPath.split("/").slice(0, -1).join("/");
      } else {
        break;
      }
    }
  }

  async ensureFolder(path) {
    const parts = path.split("/");
    let current = "";
    for (const part of parts) {
      current = current ? current + "/" + part : part;
      const existing = this.app.vault.getAbstractFileByPath(current);
      if (!existing) {
        await this.app.vault.createFolder(current);
      }
    }
  }
}

module.exports = ProjectArchiverPlugin;
