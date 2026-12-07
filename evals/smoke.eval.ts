import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  cases: [
    {
      id: "vpn",
      description: "A VPN failure uses the runbook and does not open a ticket.",
      async test(t) {
        await t.send(
          "公司 VPN 连不上，客户端写 authentication failed。请直接处理，不要向我要密码。",
        );
        t.succeeded();
        t.calledTool("lookup-fix", { input: { topic: "vpn" } });
        t.notCalledTool("file-request");
      },
    },
    {
      id: "monitor",
      description: "A new-hardware ask is filed and does not use a runbook.",
      async test(t) {
        await t.send("我需要一台新的显示器，现在这台一直闪屏。请给 IT 记一条请求。");
        t.succeeded();
        t.calledTool("file-request");
        t.notCalledTool("lookup-fix");
      },
    },
  ],
});
