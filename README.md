# 家务打卡 PWA

配合 `../files/家务分工记录器.html` 使用。手机/iPad 每天打卡 → 周末导出 xlsx → 用 HTML 版「📥 导入 Excel」→「导入到历史」累计到跨周统计。

## 目录结构

```
app/
├── index.html              主程序
├── manifest.webmanifest    PWA 元数据
├── sw.js                   离线缓存
├── icon-192.png / icon-512.png  应用图标（占位纯色，可换）
└── README.md               本文件
```

## 本地测试（Mac 桌面）

```bash
cd app
python3 -m http.server 8000
```

打开 http://localhost:8000

## 手机测试（同 WiFi）

1. Mac 上运行:
   ```bash
   python3 -m http.server 8000 --directory /Users/zhengzhang/家庭家务记录/app
   ```
2. `ipconfig getifaddr en0` 拿 Mac 的局域网 IP,比如 `192.168.1.20`
3. 手机 Safari 访问 `http://192.168.1.20:8000`

**注意**：iOS 装 PWA 到主屏需要 https，本地 http 只能验证功能。真正装到主屏用下一步。

## 部署到 GitHub Pages

```bash
cd /Users/zhengzhang/家庭家务记录/app
git init
git add .
git commit -m "init: home chore recorder PWA"
git branch -M main
# 在 GitHub 建一个空仓库,例如 chore-recorder
git remote add origin https://github.com/<你的用户名>/chore-recorder.git
git push -u origin main
```

在 GitHub 仓库页 → Settings → Pages:
- Source: `Deploy from a branch`
- Branch: `main` / `/ (root)` → Save

等 1-2 分钟,访问 `https://<你的用户名>.github.io/chore-recorder/`

## 装到 iPhone / iPad 主屏

1. Safari 打开上面的 Pages URL
2. 底部分享按钮 → 「加到主屏幕」
3. 首次启动会自动缓存所有资源,之后完全离线可用

## 使用流程

- **今日**：默认页,顶部选日期,列出全部 19 项任务,点任务 → 弹出成员多选
- **本周**：本周得分条形图 + 逐日汇总
- **更多**：改成员、改分值/类别、加临时任务、导出、开始新的一周

导出的 xlsx 文件名 = `家务记录_YYYY-MM-DD.xlsx`。通过 iOS 分享菜单发到「文件」/微信/邮件到电脑,再用 HTML 版导入。

## 数据存储

- 全部本地 `localStorage`（键名 `chore_recorder_state` 和 `chore_recorder_ui`,不与 HTML 版冲突）
- 每周导出的 xlsx 内嵌隐藏 `_data` sheet,格式与 HTML 版完全兼容,可无损往返

## 图标替换（可选）

`icon-192.png` 和 `icon-512.png` 目前是纯 navy 色占位。想换成真图标:任意 192×192 和 512×512 的 PNG 覆盖同名文件即可,SW 版本号（`sw.js` 第 3 行 `CACHE = "chore-recorder-v1"`）+1 后重新部署,已装到主屏的会更新。
