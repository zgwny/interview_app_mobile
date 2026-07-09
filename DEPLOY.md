# 手机端发布手顺（正式版）

> 更新日期：2026-07-09  
> Expo SDK：57.0.4  
> App 名称：面试题练习  
> Bundle ID：com.zgwny.interviewapp

---

## 一、Web 版发布（最快，无需审核）

> 任何人用手机浏览器即可访问，添加到主屏幕后体验接近原生 App。

### 1. 本地构建

```bash
cd /Users/zwy/Desktop/interview_app/interview_app_mobile
npx expo export --platform web
# 产物在 dist/ 目录
```

### 2. 上传到服务器

```bash
scp -i /Users/zwy/Downloads/interview.pem -r dist/* \
  ubuntu@49.232.199.82:/opt/interview/mobile/
```

### 3. 访问地址

```
http://49.232.199.82/mobile/
```

### 4. 添加到主屏幕（推荐告知用户）

- **iOS Safari**：底部「分享」→「添加到主屏幕」
- **Android Chrome**：右上角菜单 →「添加到主屏幕」

---

## 二、iOS TestFlight 内测发布

> 无需上架 App Store，最多支持 10,000 名测试用户。
> 需要：Apple Developer 账号（$99/年）+ Expo 账号（免费）

### 前置准备

```bash
# 安装 EAS CLI
npm install -g eas-cli

# 登录 Expo 账号（没有请先注册 expo.dev）
eas login

# 初始化 EAS 配置（只需首次执行）
cd /Users/zwy/Desktop/interview_app/interview_app_mobile
eas build:configure
```

### eas.json 配置

```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": false
      }
    },
    "production": {
      "ios": {
        "autoIncrement": true
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@example.com",
        "ascAppId": "YOUR_APP_STORE_CONNECT_APP_ID"
      }
    }
  }
}
```

### 构建 & 提交 TestFlight

```bash
# 云端构建 iOS（不需要 Mac/Xcode，约 10-15 分钟）
eas build --platform ios --profile preview

# 构建完成后自动提交到 TestFlight
eas submit --platform ios --latest
```

### 邀请测试用户

1. 登录 [App Store Connect](https://appstoreconnect.apple.com)
2. 找到「面试题练习」→「TestFlight」
3. 「测试员」→「+」→ 输入对方邮箱
4. 对方收到邮件后安装 TestFlight App，即可下载

---

## 三、Android APK 发布

> 不需要 Google Play，直接发 APK 文件，用户下载安装即可。

### 构建 APK

```bash
# 云端构建 Android APK（约 10 分钟）
eas build --platform android --profile preview
```

### eas.json 补充 Android 配置

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

构建完成后 EAS 提供下载链接，直接发给用户安装。

> ⚠️ Android 需要在手机设置中开启「允许安装未知来源应用」

---

## 四、正式上架 App Store / Google Play

> 需要通过苹果/谷歌审核，通常 1-3 天。

### iOS App Store

```bash
# 构建生产版本
eas build --platform ios --profile production

# 提交审核
eas submit --platform ios --latest
```

### Android Google Play

```bash
# 构建 AAB 格式（Google Play 要求）
eas build --platform android --profile production

# 提交 Google Play
eas submit --platform android --latest
```

---

## 五、更新已发布版本

### Web 版（即时生效）

```bash
npx expo export --platform web
scp -i /Users/zwy/Downloads/interview.pem -r dist/* \
  ubuntu@49.232.199.82:/opt/interview/mobile/
# 用户刷新浏览器即可看到新版本
```

### iOS / Android OTA 热更新（不经过审核）

> 适用于 JS 代码修改，不涉及原生模块变更时使用。

```bash
# 发布 OTA 更新（用户下次打开 App 自动更新）
eas update --branch production --message "修复 xxx 问题"
```

### iOS / Android 需重新审核的情况

- 修改了原生模块
- 更改了 App 名称/图标
- 升级了 Expo SDK 版本

此时需要重新构建并提交：

```bash
eas build --platform all --profile production
eas submit --platform all
```

---

## 六、环境变量配置

| 变量 | 当前值 | 说明 |
|------|--------|------|
| `EXPO_PUBLIC_API_BASE` | `http://49.232.199.82` | API 服务器地址 |

> ⚠️ 生产环境建议换成 HTTPS 域名，否则 iOS App Store 会拒绝（ATS 策略）。

修改方式：

```bash
# 创建 .env.production
EXPO_PUBLIC_API_BASE=https://your-domain.com
```

---

## 七、发布检查清单

- [ ] API 地址已换为 HTTPS 域名
- [ ] `app.json` 版本号已更新（`version` 字段）
- [ ] iOS Build Number 已递增（`ios.buildNumber`）
- [ ] Android Version Code 已递增（`android.versionCode`）
- [ ] 在真机上测试登录、刷题、完成练习完整流程
- [ ] 代码块显示正常
- [ ] 弹窗（完成练习/退出登录）正常响应

---

## 八、当前线上地址汇总

| 端 | 地址 |
|----|------|
| 手机端 Web | `http://49.232.199.82/mobile/` |
| 管理后台 | `http://49.232.199.82/` |
| API | `http://49.232.199.82/api/` |
