# Backchannel online: what I need from you

**Your part takes about 15 minutes and costs nothing.** The server is written and tested. It needs a Cloudflare account to run in. Until then the game hides "By post" and everything else works.

## At a glance

| # | Do this | Where | Result |
|---|---|---|---|
| 1 | Make a free account | Cloudflare | An account |
| 2 | Open Workers & Pages once | Cloudflare | Your `workers.dev` name |
| 3 | Copy the Account ID | Cloudflare | Value A |
| 4 | Create an API token | Cloudflare | Value B |
| 5 | Invent a host code | Your head | Value C |
| 6 | Save A, B and C as secrets | GitHub | The repo can deploy |
| 7 | Press Run workflow | GitHub | A server address |
| 8 | Tell Claude the address | Chat | "By post" appears in the game |

**Never paste A, B or C into a chat, an issue or a file.** They go in the GitHub secrets page only. The server address in step 8 is public and safe to share.

If another project's plan also asks for a Cloudflare account, use one account for both. Do steps 1 to 4 once.

## Step by step

### 1. Make the account
- Go to <https://dash.cloudflare.com/sign-up/workers-and-pages>
- Sign up and confirm your email
- Stay on the **Free** plan. Do not add a card. You do not need a domain

### 2. Claim your workers.dev name
- In the left menu open **Workers & Pages**
- Find **Your subdomain**. Accept it, or press **Change** and pick a name
- This name is public. The server will live at `https://backchannel.YOUR-NAME.workers.dev`

### 3. Copy the Account ID (value A)
- It is on the same page, labelled **Account ID**
- It is also the long code in the address bar after `dash.cloudflare.com/`

### 4. Create the API token (value B)
- Go to **Manage account**, then **Account API tokens**, then **Create Token**
- Under **Permission policies** open **Custom** and choose **Edit Cloudflare Workers**. On the older layout, press **Use template** next to that name
- Limit it to your one account. If it asks about zones, choose all zones: you have none
- Create it and copy it. **Cloudflare shows it once**

### 5. Invent a host code (value C)
- Any long phrase. Players do not need it. Only somebody starting a new match does
- It stops strangers starting matches on your account

### 6. Save all three on GitHub
- Go to <https://github.com/DanDoesGamedev/backchannel.io/settings/secrets/actions>
- Press **New repository secret** three times. The names must match exactly:

| Name | Value |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | A |
| `CLOUDFLARE_API_TOKEN` | B |
| `BACKCHANNEL_HOST_CODE` | C |

### 7. Deploy
- Go to <https://github.com/DanDoesGamedev/backchannel.io/actions/workflows/server.yml>
- Press **Run workflow**, then the green button
- When it finishes, open the run. The summary says **Server address: https://…**
- Later changes deploy themselves

### 8. Switch it on
- Tell Claude the address, or put it in `data/tunables.json` under `online`, `url`

## Optional: Discord messages
- In Discord: **Edit Channel**, **Integrations**, **Webhooks**, **New Webhook**, **Copy Webhook URL**
- Paste it into the game when you start a match. Not into GitHub
- The channel hears when a season opens, and when a quarter of the time is left and people are missing

## WhatsApp
- **Built:** a WhatsApp button beside each invitation. It opens WhatsApp with the message ready. Free, no set-up
- **Not built:** a bot that posts to a WhatsApp group. It needs a Meta business account and its own phone number, and messages sent out of the blue are charged. I could not confirm that it can post to groups
- **My advice:** use Discord for the automatic messages

## What it costs

| Free plan limit | What a seven-player match uses |
|---|---|
| About 100,000 requests a day | About 2,000, if all seven leave the page open for an hour and a half each |
| 5 GB of storage | Usually under 1 MB per match |

**Over the limit, the game stops until midnight UTC. It does not send a bill.** Finished and abandoned matches are deleted after 60 quiet days.

## Good to know
- **The host could cheat.** Whoever starts a match sees every seat's link, so they could read every letter. Fine among friends. Fixing it means accounts
- **A lost link cannot be replaced by the server.** The host can send it again from "Matches I started", on the device that started the match
- **Computers in online matches are Easy or Normal only.** Hard thinks for longer than the free plan may allow

## If something goes wrong

| You see | Do |
|---|---|
| "Not deployed: … not set yet" | A secret is missing or misspelt (step 6) |
| "Authentication error" | Make a new token (step 4) and replace `CLOUDFLARE_API_TOKEN` |
| An error about a workers.dev subdomain | Do step 2, then run the workflow again |
| Error 523 just after the first deploy | Wait a minute |

## Terms
- **Cloudflare Worker:** a small program that runs on Cloudflare's computers, so nobody has to keep one switched on
- **Durable Object:** the Worker's memory. Each match has its own
- **API token:** a password that lets one program do one job. This one lets GitHub update the server
- **Webhook:** a private address that posts a message to a channel when something is sent to it
