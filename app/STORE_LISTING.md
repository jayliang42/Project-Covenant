# App Store and Google Play | 应用商店上架资料

This page holds what the iOS and Android apps need for their store pages, and the steps to build and submit them. The apps wrap the learning site with Capacitor (`capacitor.config.ts`).<br>
这一页放 iOS 和 Android app 上架要用的文字，以及构建和提交的步骤。两个 app 都是用 Capacitor 把学习网站包起来（见 `capacitor.config.ts`）。

## Contents | 目录

- [What the apps add | app 比网站多了什么](#what-the-apps-add)
- [Store text | 商店文字](#store-text)
- [Privacy answers | 隐私问卷](#privacy-answers)
- [Age rating | 年龄分级](#age-rating)
- [Build and submit | 构建和提交](#build-and-submit)

<a id="what-the-apps-add"></a>
## What the apps add | app 比网站多了什么

- All lessons, the Bible chapters and the review data are bundled, so the app works offline from the first launch.<br>
  所有课程、圣经章节和复习数据都打包在 app 里，第一次打开就能离线用。
- A daily review reminder on the Me page, sent by the phone itself as a local notification. Tapping it opens today's review.<br>
  “我的”页面有“每天提醒我复习”，由手机在本机发出通知，点通知就打开今日复习。
- Progress is kept in the app's own storage, so the home-screen hint and the offline-save buttons of the website are not shown.<br>
  进度存在 app 自己的存储里，所以网站上的“添加到主屏幕”提示和“离线保存”按钮在 app 里不显示。

<a id="store-text"></a>
## Store text | 商店文字

| Field / 栏目 | Chinese / 中文 | English / 英文 |
| --- | --- | --- |
| Name / 名称 | 圣约学堂 | Covenant Learn |
| Subtitle (30) / 副标题 | 一步一步读懂圣经 | Learn the Bible step by step |
| Category / 类别 | 教育（次要：参考） | Education (secondary: Reference) |
| Privacy URL / 隐私网址 | https://jayliang42.github.io/Project-Covenant/learn/privacy/ | same / 同左 |
| Support URL / 支持网址 | https://jayliang42.github.io/Project-Covenant/learn/about/ | same / 同左 |

Promotional text | 宣传文字

圣约学堂用一课一课的短课，带你从对圣经好奇，到能自己读下去。中英对照，可以离线用，不用注册。<br>
Covenant Learn takes you from curiosity about the Bible to reading it on your own, one short lesson at a time. Chinese and English side by side, offline, no sign-up.

Description | 说明

圣约学堂是一个中英对照的圣经学习 app。<br>
Covenant Learn is a Chinese and English app for learning the Bible.

- 1,030 课，排在四条路径上：对圣经好奇、认真思考信仰、刚开始信、扎根成长。扎根成长里有逐章读经。<br>
  1,030 lessons on four paths: Curious, Seeking, New believer and Going deeper. Going deeper includes chapter-by-chapter reading.
- 每天的复习一次一张卡：测验题、经文、词语、人物、地名和故事主线。先自己回想，再看答案，按想起来的程度选一档，app 安排下次哪天再出现。<br>
  The daily review shows one card at a time: quiz questions, verses, words, people, places and the story line. Recall first, then check, then choose how well you remembered; the app schedules the next time.
- 词汇表收了 159 个词，课里第一次出现时可以点开看解释。<br>
  The glossary explains 159 words, and a word can be tapped the first time a lesson uses it.
- 经文用两种公有领域译本：1919 年《官话和合本》和 World English Bible，可以在 app 里读整章。<br>
  Bible text comes from two public-domain translations, the 1919 Chinese Union Version and the World English Bible, and whole chapters can be read in the app.
- 可以设一个时间，每天提醒你复习。<br>
  You can set a time for a daily review reminder.
- 不用账号，不收集任何数据，没有广告。学习记录只存在你的手机上，可以导出备份。<br>
  No account, no data collection and no ads. Your progress stays on your phone, and you can export a backup.

Keywords (App Store, 100 characters) | 关键词

- 中文：圣经,读经,查经,基督教,和合本,灵修,门徒,福音,词汇,复习
- English: bible,study,scripture,christian,chinese,bilingual,devotion,verse,review,gospel

<a id="privacy-answers"></a>
## Privacy answers | 隐私问卷

- App Store "App Privacy": choose **Data Not Collected**. The app makes no network requests of its own; links to websites open in the system browser.<br>
  App Store 的“App 隐私”：选 **不收集数据**。app 自己不发网络请求；网站链接用系统浏览器打开。
- Google Play "Data safety": the app collects no data and shares no data. Questions about encryption in transit and data deletion requests then do not apply.<br>
  Google Play 的“数据安全”：不收集数据，也不分享数据。传输加密和删除数据请求两项因此不适用。
- Export compliance: `npm run native:setup` sets `ITSAppUsesNonExemptEncryption` to NO in `ios/App/App/Info.plist`, so App Store Connect does not ask on each upload.<br>
  出口合规：`npm run native:setup` 会在 `ios/App/App/Info.plist` 里把 `ITSAppUsesNonExemptEncryption` 设为 NO，上传时不会每次再问。
- Android permissions: notifications, and starting after a reboot so the reminder survives. `npm run native:setup` removes the exact-alarm permission from `AndroidManifest.xml`, because Google Play limits it to alarm and calendar apps.<br>
  Android 权限：通知，以及开机后重新排定提醒。`npm run native:setup` 会从 `AndroidManifest.xml` 里去掉精确闹钟权限，因为 Google Play 只允许闹钟和日历类 app 使用。

<a id="age-rating"></a>
## Age rating | 年龄分级

The app has no user-generated content, chat, purchases, ads or web browsing inside the app. Bible passages and some lessons describe war, violence and death as written in the text, without images. Answer the questionnaires honestly about these text descriptions; the owner decides the level.<br>
app 没有用户发布的内容、聊天、购买、广告，也不在 app 里浏览网页。圣经经文和一些课程照原文描述战争、暴力和死亡，没有图片。填问卷时如实说明这些文字描述，选哪一档由维护者决定。

For Google Play's target audience, choosing ages 13 and over keeps the app outside the Families program requirements.<br>
Google Play 的目标受众选 13 岁及以上，app 就不用满足“家庭”计划的额外要求。

<a id="build-and-submit"></a>
## Build and submit | 构建和提交

On a Mac with Xcode, Android Studio and Node.js 22 or later:<br>
在装有 Xcode、Android Studio 和 Node.js 22 以上版本的 Mac 上：

1. `cd app && npm ci && npm run build:native && npm run native:setup`<br>
   The first command builds the site at the root path into `dist-native/`. The second creates the `ios/` and `android/` projects if they are missing, applies this app's changes, renders the icons and splash screens, and copies the site into both projects. The native projects and icons are not kept in the repository, because the publication audit keeps binary files out of it. After later changes to the site, run `npm run build:native && npx cap sync`.<br>
   第一条命令把网站按根路径构建到 `dist-native/`。第二条在缺少 `ios/` 和 `android/` 工程时生成它们，加上本 app 的改动，画出图标和启动画面，再把网站复制进两个工程。原生工程和图标不放进仓库，因为公开内容审计不让二进制文件进仓库。以后网站有改动，运行 `npm run build:native && npx cap sync`。
2. iOS: `npx cap open ios`. In Xcode, choose the team under Signing & Capabilities, set the version and build number, then Product > Archive and upload to App Store Connect.<br>
   iOS：`npx cap open ios`。在 Xcode 的 Signing & Capabilities 里选开发团队，填版本号和构建号，然后 Product > Archive，上传到 App Store Connect。
3. Android: `npx cap open android`. In Android Studio, Build > Generate Signed App Bundle, create an upload key and keep it outside the repository, then upload the `.aab` file to Play Console.<br>
   Android：`npx cap open android`。在 Android Studio 里 Build > Generate Signed App Bundle，新建上传密钥并保存在仓库以外，再把 `.aab` 文件上传到 Play Console。
4. Before submitting, run the app on a real phone: open a lesson, finish a review round, switch the reminder on and wait for it once.<br>
   提交前在真机上试一遍：打开一课，做完一轮复习，打开提醒并等它响一次。
5. On the App Store, leave China mainland out of the availability list. Apps there need a government ICP filing number.<br>
   App Store 的上架地区不要勾中国大陆，那里的 app 需要政府的 ICP 备案号。

[Back to the app README | 返回学习应用说明](README.md)
