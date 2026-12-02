# Ace Chat FastGPT 插件

![Ace Chat](logo.png)

在 FastGPT 工作流中使用 Ace Data Cloud 应用密钥发起一次新的文本对话。插件调用 `/aichat2/conversations`，模型须对当前应用可用。 [接口契约](https://docs.acedata.cloud/openapi/aichat.json)

## 快速开始

1. 安装插件，打开 [应用页面](https://platform.acedata.cloud/console/applications)；如果还没有密钥，先创建 API Key，再将原始密钥配置到插件的密钥字段。
2. 选择文本模型，填写问题或引用上游节点，可选填写指令，再确认本次请求可能产生费用。
3. 运行后使用回答文本；其他输出包含新会话 ID、服务返回的结束原因、用量和追踪 ID。

每次运行均不带已有会话 ID，并请求跳过历史和账户长期记忆；当前版本不提供续聊或读取会话。Ace Chat 仍可能在应用账户下保存本次会话，使用共享密钥时应注意账户操作人员的访问范围。空的无人值守 Skill 和 MCP 列表不预授权其写操作，内置工具仍可能可用。 [隐私说明](https://github.com/AceDataCloud/AceChatFastGPT/blob/main/PRIVACY.md)

模型和适用工具可能消耗积分。超时或未完成时，请先检查原请求或返回的会话 ID，再决定是否重试。本版本不支持流式、附件或暂停后继续。
