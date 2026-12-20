---
name: antiforensics
description: 痕迹清理与对抗溯源：清日志、抹时间戳、处理上传物，以及知道哪些痕迹清不掉
whenToUse: 演练收尾，或发现目标有溯源能力需要降低暴露面时
role: internal
enabled: true
---

# 痕迹清理与对抗溯源

**先认清一件事**：痕迹清理只能降低概率，不能消除。真正决定暴露面的是**进入方式**——低频、走合法通道、少落地文件的行动本来就不留多少痕迹。

## 一、清哪些（按优先级）

| 位置 | 痕迹 | 清理方式 |
| --- | --- | --- |
| Web 访问日志 | 你的 IP、UA、请求路径 | 按时间窗过滤删除，或直接截断 |
| 系统日志 | 登录记录、命令历史 | Linux `/var/log/`，Windows 事件日志 |
| 上传的文件 | webshell、工具、临时脚本 | 删文件，注意别留下回收站 |
| 进程/服务 | 持久化项、监听端口 | 停服务、删计划任务 |
| 账号 | 新建的用户、SSH key | 删账号、清 authorized_keys |
| 数据库 | 新建表、写入的记录 | 删表、清日志表 |

## 二、Linux

```bash
# 登录与命令记录
rm -f ~/.bash_history && history -c
sed -i '/<YOUR_IP>/d' /var/log/auth.log /var/log/secure /var/log/wtmp 2>/dev/null
sed -i '/<YOUR_IP>/d' /var/log/nginx/access.log 2>/dev/null

# wtmp/btmp 是二进制，要用专用工具
utmpdump /var/log/wtmp | grep -v '<YOUR_IP>' | utmpdump -r > /tmp/wtmp.clean

# 上传物
rm -f /tmp/<payload> ~/.cache/<x>

# 持久化
crontab -l | grep -v '<marker>' | crontab -
rm -f /etc/systemd/system/<svc>.service
systemctl daemon-reload
```

## 三、Windows

```powershell
# 事件日志（需要管理员）
wevtutil cl Security
wevtutil cl System
wevtutil cl Application

# PowerShell 历史
Remove-Item (Get-PSReadlineOption).HistorySavePath

# 计划任务 / 服务
schtasks /delete /tn <name> /f
sc delete <svc>

# 上传物与回收站
Remove-Item -Recurse -Force $env:TEMP\<x>
Clear-RecycleBin -Force
```

## 四、时间戳（仅对高价值文件）

```powershell
# 对齐到同目录其他文件的常见时间，别用未来/整点时间
$ref = (Get-Item 'C:\Windows\System32\<REF>.dll').LastWriteTime
(Get-Item '<TARGET_FILE>').LastWriteTime = $ref
```

Linux：`touch -r /etc/passwd <file>`。

## 五、清不掉的痕迹（必须提前知道）

| 痕迹 | 为什么清不掉 |
| --- | --- |
| 网络设备日志 | 防火墙/流量探针不受你控制 |
| 集中日志服务器 | 已实时转发出去，本地删了没用 |
| EDR 遥测 | 在内存里采集，直接上报云端 |
| 云审计（CloudTrail/操作审计） | 云厂商侧留存 |
| 文件系统残留 | 磁盘底层数据、日志的日志 |
| 其他主机的日志 | 你横向过的每一台都有一份 |

**结论**：如果目标是**有 EDR + 集中日志**的环境，把精力放在「少留痕迹」上，而不是事后删。

## 六、降低暴露面的行动原则

1. **少落地**：能在内存执行就别写文件（交给 `av-edr-bypass`）
2. **低频**：C2 beacon 间隔拉长，别做规律性回连
3. **走合法通道**：优先用目标已有业务域名/证书
4. **不碰敏感操作**：删数据、改配置这类动作会立刻惊动人
5. **单点最小化**：每台机器只操作必要的东西，别在十台机器上都留工具

## 七、收尾检查清单

- [ ] 持久化项全部移除并验证（重启后确认没回来）
- [ ] 上传的文件全部删除（包括临时目录、缓存）
- [ ] 新建的账号/SSH key 删除
- [ ] 数据库新增记录清理
- [ ] 本地日志按时间窗清理
- [ ] C2 基础设施（域名/VPS）关闭
- [ ] **交付报告里写清楚**：哪些痕迹无法清理，供委托方评估

最后一条最重要——**如实告知残留痕迹**比假装清干净更专业。