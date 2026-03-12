# Receipt Note

一个面向在日购物场景的 iPhone App 方案，核心是把 `小票记录 + 商品翻译 + 轻记账 + 日语学习` 放到同一个使用流程里。

## 当前已完成的 MVP

- 首页：显示累计小票、总消费、未消耗商品数量
- 新增小票：拍照或从相册导入小票图片
- 识别确认：生成一份可编辑的示例 OCR 结果
- 历史记录：保存并展示本地购物记录
- 小票详情：切换日文 / 中文 / 英文，标记商品是否已消耗
- 本地持久化：使用 AsyncStorage 保存记录

## 本地运行

1. 在当前目录执行 `npm install`
2. 执行 `npm start`
3. 在 iPhone 安装 `Expo Go`
4. 让手机和电脑处于同一网络
5. 用 Expo Go 扫描终端中的二维码

说明：

- 你当前这台 Windows 机器不能直接运行 iOS Simulator
- 但可以通过 Expo Go 在真机 iPhone 上测试
- 如果未来切到 Mac，再运行 `npm run ios` 即可连模拟器

## 当前技术方案

- React Native + Expo
- React Navigation
- AsyncStorage
- Expo Image Picker

## 文档目录

- [V1 产品需求](C:/Users/wo4wa/OneDrive/Documents/postingJP/docs/prd-v1.md)
- [技术方案](C:/Users/wo4wa/OneDrive/Documents/postingJP/docs/technical-design.md)
- [数据模型](C:/Users/wo4wa/OneDrive/Documents/postingJP/docs/data-model.md)

## 下一步建议

1. 接入真实 OCR，把示例识别替换成图片文本识别
2. 增加搜索、筛选和月度统计
3. 增加词汇收藏和学习页
4. 接入云端同步或导出能力