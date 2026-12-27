# 发布到 npm（手动步骤）

> 必须使用**交互式终端**（Windows Terminal / PowerShell 窗口）。  
> 自动化 Agent 的 shell 没有 TTY，npm 12 会直接返回 `EOTP`，无法完成发布需要的 2FA 验证。

当前 npm 账号：`sven_17`  
包名：`dsh-workspace-treeworks`  
本机默认 registry 是 `https://registry.npmmirror.com`，因此下面的命令都显式指定公共 registry。

## 步骤

1. 更新 `package.json` 和 `package-lock.json` 中的版本号，提交并推送到 GitHub。

2. 运行检查和测试：

   ```powershell
   cd "D:\DSHplugins\工作区优化插件"
   npm run check
   npm test
   ```

3. 确认 npm 登录状态：

   ```powershell
   npm whoami --registry=https://registry.npmjs.org
   ```

   应输出 `sven_17`。如果提示未登录，先执行：

   ```powershell
   npm login --registry=https://registry.npmjs.org --auth-type=web
   ```

4. 在交互式终端中发布：

   ```powershell
   npm publish --registry=https://registry.npmjs.org --access public
   ```

   - 如果终端显示 `Authenticate your account at:` 和认证 URL，按提示在浏览器中完成安全密钥 / 2FA 验证。
   - 当前账号启用了 2FA，发布需要人工在浏览器确认；终端会在验证完成后自动继续。
   - 如果终端要求输入一次性验证码，输入后回车，或直接使用：

     ```powershell
     npm publish --registry=https://registry.npmjs.org --access public --otp=你的6位验证码
     ```

5. 发布成功后确认线上版本（npm 提示 “being processed” 时等几分钟再查）：

   ```powershell
   npm view dsh-workspace-treeworks version --registry=https://registry.npmjs.org
   ```

## 备注

- GitHub 推送不属于 npm 发布步骤；仍需先 `git push`，市场/用户才能从仓库看到源码。
- npm 的调试日志会把认证 URL 中的 token 显示为 `***`，所以不要尝试从日志里复制认证链接。
- 不要把 npm token 写入仓库或文档。
