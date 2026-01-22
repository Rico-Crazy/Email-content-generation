# Email Content Generation Tool

基于 AI（OpenAI GPT / Google Gemini）的邮件内容生成工具，根据客户身份自动生成个性化跟进邮件。

## 功能特点

- 支持 Excel (.xlsx) 和 CSV 格式的客户数据输入
- 支持 OpenAI GPT 和 Google Gemini 两种 AI 服务
- 根据客户身份类型生成个性化邮件内容
- 每个客户生成 3 封跟进邮件（间隔 1、3、5 天）
- 导出带有发送日期的 Excel 文件

## 安装

```bash
# 安装依赖
pip install -r requirements.txt

# 复制环境配置文件
cp .env.example .env

# 编辑 .env 文件，填入你的 API Key
```

## 配置

编辑 `.env` 文件：

```
# 选择 AI 服务: "openai" 或 "gemini"
AI_PROVIDER=openai

# OpenAI 配置
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini

# Gemini 配置
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```

## 输入文件格式

客户数据文件必须包含以下列：

| 列名 | 说明 |
|------|------|
| email | 客户邮箱地址 |
| identity | 客户身份类型 |
| contact_name | 联系人姓名（可为空） |

身份类型（identity）支持以下值：
- `无法判断`
- `wholesale`
- `resale`
- `online seller`
- `physical store seller`

示例 CSV 文件：
```csv
email,identity,contact_name
john@example.com,wholesale,John Smith
sarah@shop.com,online seller,Sarah
```

## 使用方法

### 基本用法（交互式输入项目优势）

```bash
python main.py customers.xlsx
```

### 从文件读取项目优势

```bash
python main.py customers.xlsx --advantages-file advantages.txt
```

### 指定 AI 服务

```bash
# 使用 OpenAI
python main.py customers.xlsx --provider openai

# 使用 Gemini
python main.py customers.xlsx --provider gemini
```

### 指定输出文件

```bash
python main.py customers.xlsx -o my_emails.xlsx
```

### 生成中文邮件

```bash
python main.py customers.xlsx --language Chinese
```

### 验证输入文件（不生成邮件）

```bash
python main.py customers.xlsx --dry-run
```

## 输出文件

生成的 Excel 文件包含以下列：

| 列名 | 说明 |
|------|------|
| Email | 客户邮箱 |
| Contact Name | 联系人姓名 |
| Identity | 客户身份 |
| Follow-up # | 跟进邮件序号（1/2/3） |
| Send Date | 建议发送日期 |
| Email Content | 邮件内容 |

## 项目结构

```
Email-content-generation/
├── main.py              # 命令行入口
├── config.py            # 配置文件
├── file_reader.py       # 文件读取模块
├── ai_service.py        # AI 服务模块
├── email_generator.py   # 邮件生成核心逻辑
├── exporter.py          # Excel 导出模块
├── prompts.py           # AI 提示词模板
├── requirements.txt     # 依赖列表
├── .env.example         # 环境变量示例
├── sample_customers.csv # 示例客户数据
└── sample_advantages.txt # 示例项目优势
```

## 示例

运行示例：

```bash
# 使用示例文件测试
python main.py sample_customers.csv --advantages-file sample_advantages.txt
```
