import { slackChannel } from "@grok/agent-sdk/channels/slack";

export default slackChannel({
  envPrefix: "IT_HELPDESK",
  suggestedPrompts: [
    {
      title: "VPN 连不上",
      message: "公司 VPN 连不上，请按值班步骤帮我处理。",
    },
    {
      title: "邮箱登不进",
      message: "我登不进公司邮箱，请按值班步骤帮我处理。",
    },
    {
      title: "打印机没反应",
      message: "办公室打印机不出纸，请按值班步骤帮我处理。",
    },
  ],
});
