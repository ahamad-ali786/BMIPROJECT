# AI search setup

The search box on the home page now opens a conversation. The server sends questions to the OpenAI Responses API with web search enabled, and the page displays source links with each answer.

## Configure the API key

The API key must be set on the server. Do not put it in `index.html`, JavaScript, or any file committed to GitHub.

For the Railway deployment, add `OPENAI_API_KEY` under the service's Variables, then redeploy. You can optionally add `OPENAI_MODEL`; the default is `gpt-6-luna`.

For a local Tomcat run, set `OPENAI_API_KEY` in the environment before starting Tomcat. In PowerShell, set it for the current terminal with:

```powershell
$env:OPENAI_API_KEY = "your-api-key"
```

## Usage and cost

OpenAI API usage is billed separately from a ChatGPT subscription. This app limits each answer to one web search tool call and applies a basic per-IP request limit. Check API billing and usage limits before sharing a public deployment.
