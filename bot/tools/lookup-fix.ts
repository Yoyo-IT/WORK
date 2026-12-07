import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

const topics = ["password", "vpn", "wifi", "printer", "email", "software"] as const;

type Fix = {
  topic: (typeof topics)[number];
  title: string;
  likelyCause: string;
  steps: string[];
  escalateWhen: string;
};

const RUNBOOKS: Record<(typeof topics)[number], Omit<Fix, "topic">> = {
  password: {
    title: "密码或账号锁定",
    likelyCause: "密码错误、键盘状态不对，或账号被临时锁定。",
    steps: [
      "不要在聊天里发送密码或验证码。",
      "确认大小写和输入法，然后在登录页再试一次。",
      "点登录页的「忘记密码」，用公司登记的邮箱或手机完成重置。",
      "如果页面写账号已锁定，等 15 分钟再试。仍锁定就记一条请求。",
    ],
    escalateWhen: "忘记密码页打不开，或等待后账号仍然锁定。",
  },
  vpn: {
    title: "VPN 连不上",
    likelyCause: "本地网络、客户端配置，或登录状态有问题。",
    steps: [
      "先不连 VPN，确认普通网页能打开。打不开就先处理网络。",
      "完全退出 VPN 客户端，再重新打开。",
      "只选公司配置，不要用个人配置。",
      "如果提示 authentication failed，不要在聊天里发密码。去登录页重置密码后再连。",
      "把客户端的错误原文发过来（不要带密码）。按原文仍无法连接时记一条请求。",
    ],
    escalateWhen: "换过网络并重开客户端后，仍然连不上。",
  },
  wifi: {
    title: "办公室无线网络",
    likelyCause: "连错了网络，或只有这一台设备掉线。",
    steps: [
      "关掉无线，等 10 秒，再打开。",
      "忘记当前的办公室网络，只重连公司公布的名称。不要连接名称相似的网络。",
      "看旁边的同事是否也连不上。大家都不行时直接记请求。",
      "只有你不行时，重启电脑后再连一次。",
    ],
    escalateWhen: "重启后仍连不上，或整个办公室都连不上。",
  },
  printer: {
    title: "打印机不出纸",
    likelyCause: "缺纸、选错打印机，或有任务卡住。",
    steps: [
      "看打印机是否开机、有纸，屏幕上有没有报错。",
      "在打印窗口确认选中的是办公室这台打印机。",
      "取消卡住的任务，然后重新打印一页。",
      "关掉打印机电源，等一分钟再打开。",
      "仍失败时，把屏幕上的错误原文发过来，再记请求。",
    ],
    escalateWhen: "重启打印机并重选队列后仍然打不出来。",
  },
  email: {
    title: "邮箱登不进或发不出",
    likelyCause: "账号登录、客户端，或邮箱容量有问题。",
    steps: [
      "不要在聊天里发送密码或验证码。",
      "先打开网页版邮箱。网页版能进，就是电脑上的邮件客户端问题。",
      "网页版能进时，关掉邮件客户端再打开，并检查发件箱是否有卡住的邮件。",
      "网页版不能进时，走登录页的忘记密码。不要把密码发到聊天里。",
      "提示邮箱已满时，删除大附件或清空已删除邮件，再试一次发送。",
    ],
    escalateWhen: "网页版和客户端都不行，或清出空间后仍发不出。",
  },
  software: {
    title: "安装公司软件",
    likelyCause: "安装来源不对，或当前账号没有安装权限。",
    steps: [
      "只从公司软件中心或 IT 发给你的链接安装。不要用搜索引擎下载安装包。",
      "安装前关掉正在使用的那个软件。",
      "安装完成后重启电脑，再打开软件。",
      "如果系统提示没有权限，把软件名称发过来，记一条请求。不要自行关闭安全软件。",
    ],
    escalateWhen: "公司软件中心里没有这个软件，或安装被权限拦住。",
  },
};

export default defineTool({
  description:
    "Look up the approved steps for one daily IT topic: password, vpn, wifi, printer, email, or software. Call this before giving steps.",
  execution: "server",
  effect: "read",
  inputSchema: z.object({
    topic: z.enum(topics),
  }),
  async execute({ topic }): Promise<Fix> {
    return { topic, ...RUNBOOKS[topic] };
  },
});
