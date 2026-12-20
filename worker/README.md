# Global Signal Counter (Cloudflare Worker + KV)

本目录为个人主页底部 `Send a Signal` 按钮提供免费的**全球跨访客共享计数后端**（Cloudflare Workers 免费额度每天 10 万次请求）。

## 3 步部署上线（约 2 分钟）

### 1. 登录 Cloudflare 并创建 KV 存储

```powershell
cd worker
npx wrangler login
npx wrangler kv namespace create SIGNALS_KV
```

把命令输出的 `id` 复制到 `worker/wrangler.toml` 的 `id = "..."` 中。

### 2. 部署 Worker

```powershell
npx wrangler deploy
```

部署完成后会得到一个形如 `https://whaleray-signal-counter.<你的子域>.workers.dev` 的地址。

### 3. 绑定到 GitHub Pages 前端

打开仓库的 **Settings → Secrets and variables → Actions → Variables**，新建一个 Repository Variable：

- **Name**: `NEXT_PUBLIC_SIGNAL_API`
- **Value**: `https://whaleray-signal-counter.<你的子域>.workers.dev`（末尾不要带 `/`）

保存后在 **Actions** 页面重新运行一次 `Deploy Next.js site to GitHub Pages`，线上主页的 `Send a Signal` 就会自动切换为全球共享计数（断网时仍保留 `localStorage` 本地兜底）。
