# 去特征原版美化主题

这是一个可复制到兼容站点主题目录的前端主题包，项目名称为 **去特征原版美化主题**。本仓库整理了主题模板、前端资源、运行时依赖、许可证说明、预览图和本地校验脚本；不包含服务器配置、部署历史、账号、SSH、私钥、快照或验收记录。

## 功能

- 以奶白、浅杏粉和低饱和玫红为主的登录、注册和用户中心视觉样式。
- 提供桌面端与移动端适配的布局、卡片、表单、表格、弹窗、导航和主题色样式。
- 保留现有前端运行契约：`authorization`、`umi_locale`、`window.settings`、`webpackJsonp`、`/api/v1`，以及动态配色目录 `/theme/default/assets/theme/`。
- 通过带内容哈希的 CSS/JS 文件名减少资源错配；模板中的引用已与仓库文件同步。
- `config.json` 只提供主题参数模板，默认不携带生产背景图地址；站点标题、描述、logo、背景和自定义页脚仍由后端模板配置项提供。

## 安装结构

将本仓库根目录的内容复制到站点的主题目录，例如 `public/theme/<theme>/`。不要再套一层 `repo/` 目录。至少保留以下结构：

```text
<theme>/
├─ assets/
│  ├─ ui.428ee5016ef8.css
│  ├─ app.914c55747fd4.css
│  ├─ custom.0b0c6234bad6.css
│  ├─ site.fed7dad97e4b.css
│  ├─ vendor.06a79db9c559.js
│  ├─ ui.51032d5f993a.js
│  ├─ app.683b2a66ca9d.js
│  ├─ custom.d2306b9c85cb.js
│  ├─ site.0db9e598facf.js
│  ├─ i18n/
│  ├─ images/icon/
│  ├─ static/
│  └─ theme/
├─ config.json
└─ dashboard.blade.php
```

安装前请在站点自己的备份流程中备份原主题，并先在测试环境检查模板变量和后端版本。安装后执行 `python tools/check_release.py` 做本地静态检查。

`assets/theme/` 是本包随附的配色资源。前端运行时仍可能从平台的 `/theme/default/assets/theme/` 读取动态配色文件；如果站点以非 `default` 名称安装，请确认宿主平台继续提供这个兼容路径，不要把它改成站点生产域名。

## 兼容范围与运行边界

### 兼容范围

本包面向提供 Laravel Blade 主题模板、现有 Umi/React 前端运行时和以下模板变量的站点：

- `$theme`、`$title`、`$version`、`$theme_config`、`$description`、`$logo`。
- `$theme_config` 中的 `theme_color`、`background_url`、`theme_sidebar`、`theme_header`、`custom_html`。
- 现有 `/api/v1` 接口前缀、登录授权存储和语言切换机制。

具体后端版本、插件、支付适配、验证码配置和自定义路由必须由部署者在测试环境确认。本主题包不替换后端、不迁移数据库，也不改变价格、订阅、支付、订单、工单或权限规则。

### 去特征的准确边界

“去特征”仅指对本次发布的活动主题模板和九个哈希资源中已确认的可见产品命名、构建路径元数据及主题标识做有限的前端命名整理。它不代表匿名化、安全加固、反检测或删除所有第三方来源痕迹，也不保证浏览器、依赖库、字体、图标、接口响应和业务行为无法被识别。

- `authorization`、`umi_locale`、`window.settings`、`webpackJsonp` 和 `/api/v1` 等运行契约保留。
- API 路径、登录流程、动态配色加载和用户输入行为未被改写。
- 没有预置生产站点 URL、联系人、Telegram 账号、邮箱账号或客服链接；`custom_html` 和后端返回的动态字段仍可能由部署者自行提供。
- 上游运行包中的通用第三方文档/集成地址（例如验证码或支付 SDK 地址）按原资源保留，不应误认为本项目的站点地址。

## 预览

以下图片均为本地整理的预览素材。仪表盘图片使用**虚构测试数据，仅用于演示**；两张注册页来自公开未登录页面，作为公开页面预览。

### 仪表盘桌面演示（虚构数据）

![仪表盘桌面演示（虚构数据）](docs/images/dashboard-1440-demo.png)

### 注册页移动端（公开未登录页面）

![注册页移动端（公开未登录页面）](docs/images/register-390-public.png)

### 注册页桌面端（公开未登录页面）

![注册页桌面端（公开未登录页面）](docs/images/register-1440-public.png)

仪表盘预览中的用户名、套餐、日期和公告属于虚构演示数据；注册页图片是公开未登录页面的视觉预览。

## CDN 旧缓存提示

文件名中的内容哈希和模板查询参数只能降低新旧资源混用的概率，不能自动清理 CDN、浏览器 Service Worker 或中间代理中的旧 HTML。若发布后仍显示旧外观，请先确认服务器返回的是本仓库的 `dashboard.blade.php`，再按站点流程刷新 HTML 缓存，最后使用浏览器强制刷新（桌面端可使用 `Ctrl+F5`，移动端关闭旧标签后重新打开）。

## 目录保护示例

`docs/nginx-theme-directory-protection.example.conf` 只保护主题目录中的 Blade 模板、备份、源码映射、配置示例和隐藏文件，不含真实的 `server_name`、root、证书路径或线上站点配置。请由部署者结合现有 Nginx 配置审阅后手工合并，不能直接替代站点配置。

## 版权与许可证

本仓库不对所有文件声明统一的第三方许可证，也不把上游后端或图标、字体、打包依赖笼统重新授权为本项目原创。

- [LICENSES/backend-LICENSE.txt](LICENSES/backend-LICENSE.txt) 是随来源提供的上游 MIT 许可证副本，版权归属为 `Tokumeikoi`；使用相应上游代码时必须继续保留该声明和许可文本。
- 哈希 CSS/JS、字体、图标和编译依赖中的原始授权注释保持原样，未在整理时删除。Font Awesome、Simple Line Icons、normalize.css 及其他依赖应分别遵循其随附的版权和许可证要求；仓库不以一个新的根许可证覆盖它们。
- 主题配置、模板改写和本仓库整理说明的权利边界不能替代上游资产的许可证。准备公开发布前，请按你实际拥有的源码、设计素材和第三方依赖逐项复核归属。

## 本地校验

在仓库根目录执行：

```text
python tools/check_release.py
```

脚本会检查安装结构、哈希文件名、模板引用、动态配色路径、运行契约、旧资源/备份/示例文件和明显凭据串，并在本机有 `node` 时执行 JavaScript 语法检查，适用于发布前的本地一致性检查。

如果系统没有把 Node.js 放入 `PATH`，可显式传入本地 Node 可执行文件：

```text
python tools/check_release.py --node C:\\path\\to\\node.exe
```

