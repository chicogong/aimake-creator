# macOS 安装包发行

DMG 和 ZIP 都包含原生 Aimake、固定版本的 Node.js、渲染器及本机插件资源。每次只构建当前 Mac 架构的安装包，最低系统版本为 macOS 14。

| 文件名 | Apple 验证 | 交付用途 |
| --- | --- | --- |
| `Aimake-v<版本>-macOS-Preview.dmg` 或同名 ZIP | 本机临时签名，无 Apple 公证票据 | 源码开发和技术预览。通过网络下载后 Gatekeeper 可能拒绝打开。面向普通体验者可先使用在线工坊，或用下方 CLI 包运行本地工坊。 |
| `Aimake-v<版本>-macOS.dmg` 或同名 ZIP | Developer ID Application 签名，Apple 公证，已附票据并通过系统评估 | 可向体验者直接分发。 |

加 `--dev` 会生成可与 Aimake 并存的 `Aimake Dev.app`，文件名以 `Aimake-Dev-` 开头。

## 本地预览

```sh
pnpm install --frozen-lockfile
pnpm build
node scripts/build-macos-dmg.mjs --dev --out dist-desktop/dev
```

脚本会验证 DMG 完整性，挂载镜像并解压 ZIP，分别从包内 Node 运行渲染和 OpenCode 插件检查。只需本地运行时，也可以用 `pnpm desktop:build` 构建开发应用。

## 正式发行

需要 Xcode 命令行工具、已解锁钥匙串中的 **Developer ID Application 证书和对应私钥**，以及 Apple 公证服务的认证。可以在“钥匙串访问”中查找证书，或运行 `security find-identity -v -p codesigning` 检查可用身份。准备一次公证凭据，例如使用 Apple ID、Team ID 和 App 专用密码。

```sh
xcrun notarytool store-credentials aimake-release
```

使用交互式提示输入凭据。也可通过该命令保存 App Store Connect API 密钥。构建只接收钥匙串配置名和签名身份。

```sh
export AIMAKE_MACOS_DEVELOPER_ID='Developer ID Application: 你的主体名称 (TEAMID)'
export AIMAKE_MACOS_NOTARY_PROFILE=aimake-release
pnpm build
node scripts/build-macos-dmg.mjs --release --out dist-desktop/release
```

`AIMAKE_MACOS_DEVELOPER_ID` 也可以是证书的完整 SHA-1 指纹。使用独立钥匙串时，设置 `AIMAKE_MACOS_KEYCHAIN` 为其绝对路径，并将证书及公证凭据保存在该钥匙串。直接调用 `build-macos-app.mjs --release` 会得到签名的应用，完整公证及安装包验收由 DMG 构建脚本完成。

构建先签内置 Node，再签外层应用，两者均启用强化运行时及安全时间戳，JIT 权限仅分配给 Node。脚本把应用的临时 ZIP 提交给 Apple，等待 Accepted 并把票据附到应用，再创建可分发 ZIP。DMG 装入已附票据的应用后，单独签名、提交和附票据。两个最终包都会重新打开，验证其中的应用签名、票据和系统分发评估。失败时可凭输出的提交 ID 执行 `xcrun notarytool log <提交ID> --keychain-profile aimake-release` 查看 Apple 的诊断。

[Apple 代码签名](https://developer.apple.com/documentation/xcode/creating-distribution-signed-code-for-the-mac) · [Apple 公证流程](https://developer.apple.com/documentation/security/customizing-the-notarization-workflow) · [Apple 安装包指南](https://developer.apple.com/documentation/xcode/packaging-mac-software-for-distribution)

## GitHub Actions

工作流 `desktop.yml` 的手动运行可选择 `preview` 或 `release`。推送 `v<package.json 版本>` 标签时，完整签名配置会启用正式发行。全空配置生成明确标为 Preview 的安装包。部分配置或显式要求 release 时缺少凭据会中止构建。

| 仓库设置 | 用途 |
| --- | --- |
| Variable `MACOS_DEVELOPER_ID` | 完整 Developer ID Application 主体名称或指纹 |
| Secrets `MACOS_CERTIFICATE_P12_BASE64`、`MACOS_CERTIFICATE_PASSWORD` | 包含证书和私钥的 PKCS#12 文件 Base64 及其导出密码 |
| Secrets `MACOS_NOTARY_KEY_BASE64`、`MACOS_NOTARY_KEY_ID`、`MACOS_NOTARY_ISSUER_ID` | 团队 App Store Connect API 的公证密钥 Base64、Key ID 和 Issuer ID |

工作流在临时钥匙串中载入凭据并于结束时清理。标签对应的 GitHub Release 附带两个安装包、版本一致的 npm 包 `aimake-studio-<版本>.tgz`、`aimake-tech-journal-<版本>.zip` 和 `aimake-local-marketplace-<版本>.zip`。

下载 npm 包后，可在装有 Node.js 22 或更新版本的电脑上运行 `npm install -g ./aimake-studio-<版本>.tgz`。将科技图刊 ZIP 解压后，用 `aimake studio --workspace "./科技图刊"` 在浏览器中打开可编辑的示例工作区。
