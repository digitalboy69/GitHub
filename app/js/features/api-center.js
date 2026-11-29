/* ---------- API Center: labelled "get key" pages for popular services ---------- */
(()=>{
/* name ~ link ~ what it is for ~ search words ~ steps (optional) */
const DATA={
'AI':`OpenAI~platform.openai.com/api-keys~ChatGPT models in your app~chatgpt gpt
Claude~platform.claude.com/settings/keys~Anthropic’s AI models~anthropic
Google Gemini~aistudio.google.com/apikey~Google’s AI models~ai studio
Grok (xAI)~console.x.ai~xAI models~xai~Open API Keys, then create one
Mistral~console.mistral.ai/api-keys~Mistral AI models~
Groq~console.groq.com/keys~Fast AI model hosting~
OpenRouter~openrouter.ai/settings/keys~Many AI models with one key~
DeepSeek~platform.deepseek.com/api_keys~DeepSeek models~
Perplexity~www.perplexity.ai/settings/api~AI answers with web search~
Cohere~dashboard.cohere.com/api-keys~Text AI and search~
Together AI~api.together.ai/settings/api-keys~Open AI models~
Hugging Face~huggingface.co/settings/tokens~Open models and datasets~hf
Replicate~replicate.com/account/api-tokens~Run image and video models~
ElevenLabs~elevenlabs.io/app/settings/api-keys~AI voices~speech tts
Stability AI~platform.stability.ai/account/keys~AI images~`,
'Code & hosting':`GitHub~github.com/settings/personal-access-tokens/new~Read or change your code~git pat~Choose repos and permissions, then Generate token
GitLab~gitlab.com/-/user_settings/personal_access_tokens~GitLab projects~
Vercel~vercel.com/account/tokens~Publish websites~
Netlify~app.netlify.com/user/applications~Publish websites~
Render~dashboard.render.com/u/settings~Host apps and servers~
Railway~railway.com/account/tokens~Host apps and databases~
Cloudflare~dash.cloudflare.com/profile/api-tokens~Domains, DNS and workers~dns domain
DigitalOcean~cloud.digitalocean.com/account/api/tokens~Cloud servers~
AWS~console.aws.amazon.com/iam/home#/security_credentials~Amazon cloud~amazon s3~Powerful keys: ask an expert before creating one
Google Cloud~console.cloud.google.com/apis/credentials~Google services~gcp
Microsoft Azure~portal.azure.com~Microsoft cloud~~Open your resource, then Keys and Endpoint
npm~www.npmjs.com/settings/~/tokens~Publish JavaScript packages~
Docker Hub~app.docker.com/settings/personal-access-tokens~Container images~`,
'Database & login':`Supabase~supabase.com/dashboard/project/_/settings/api-keys~Database and user login~postgres~Copy the publishable key. Keep the secret key private
Firebase~console.firebase.google.com~Google app database~~Open your project, then Project settings
MongoDB Atlas~cloud.mongodb.com~Document database~mongo~Open Database, then Connect
Neon~console.neon.tech/app/settings/api-keys~Postgres database~
Upstash~console.upstash.com~Redis and queues~redis
PlanetScale~app.planetscale.com~Database hosting~mysql
Clerk~dashboard.clerk.com~User login~auth
Auth0~manage.auth0.com~User login~auth`,
'Payments':`Razorpay~dashboard.razorpay.com~Accept payments in India~upi~Account & Settings, API Keys. Choose Test mode first
Stripe (test)~dashboard.stripe.com/test/apikeys~Accept card payments~
PayPal~developer.paypal.com/dashboard/applications~PayPal payments~~Start with Sandbox
Cashfree~merchant.cashfree.com~Payments in India~~Open Developers, and use Test mode first`,
'Email & SMS':`Resend~resend.com/api-keys~Send app emails~mail
SendGrid~app.sendgrid.com/settings/api_keys~Send app emails~mail
Mailgun~app.mailgun.com~Send app emails~mail
Brevo~app.brevo.com/settings/keys/api~Email marketing~mail
Twilio~console.twilio.com~SMS and calls~otp whatsapp
MSG91~control.msg91.com~SMS and OTP in India~otp`,
'Chat & social':`Telegram bot~t.me/BotFather~Make a Telegram bot~botfather~Send /newbot and follow the replies
Discord~discord.com/developers/applications~Discord bots~~Create an application, then open Bot
Slack~api.slack.com/apps~Slack apps~
Meta / WhatsApp~developers.facebook.com/apps~WhatsApp, Instagram, Facebook~insta fb
X (Twitter)~developer.x.com/en/portal/dashboard~Post and read on X~twitter
YouTube~console.cloud.google.com/apis/library/youtube.googleapis.com~YouTube data~~Enable the API, then create a key under Credentials
Reddit~www.reddit.com/prefs/apps~Reddit apps~`,
'Maps, media & tools':`Google Maps~console.cloud.google.com/google/maps-apis/credentials~Maps in your app~location
Mapbox~console.mapbox.com/account/access-tokens~Custom maps~
OpenWeather~home.openweathermap.org/api_keys~Weather data~
Cloudinary~console.cloudinary.com/settings/api-keys~Image and video storage~
Unsplash~unsplash.com/oauth/applications~Free photos~
Notion~www.notion.so/developers/connections~Connect Notion pages~
Airtable~airtable.com/create/tokens~Spreadsheet database~
Figma~www.figma.com/settings~Design files~~Open Security, then personal access tokens
Linear~linear.app/settings/api~Task tracking~
Sentry~sentry.io/settings/account/api/auth-tokens~Error tracking~
PostHog~us.posthog.com/settings/user-api-keys~App analytics~`};
let cat='AI';
const old=hub;
hub=function(){old();const find=$('#hb-find'),mine=hubGet().mine||[];
 const card=(c,[n,u,what,words='',steps=''])=>`<div class="ac-card" data-c="${esc(c)}" data-s="${esc((n+' '+what+' '+words+' '+c).toLowerCase())}"><div><b>${esc(n)}</b><span>${esc(what)}</span></div><a class="btn pri" href="${esc(u)}" target="_blank" rel="noopener">Get key ↗</a><details><summary>How?</summary><p>${esc(steps||'Sign in, create a new key')}. Copy it right away: many sites show it only once.${c=='Payments'?' 💳 This key can move money. Share only TEST keys.':''}</p></details></div>`;
 const cards=Object.entries(DATA).flatMap(([c,s])=>s.split('\n').map(l=>{const p=l.split('~');if(l.startsWith('npm~'))p.splice(1,3,'www.npmjs.com/settings/~/tokens',p[3]);p[1]='https://'+p[1];return card(c,p)}));
 mine.forEach((m,i)=>cards.push(card('My links',[m.n,m.u,'Added by you','','Open the page and create your key']).replace('<details>',`<button data-drop="${i}">Remove</button><details>`)));
 const sec=document.createElement('section');sec.id='ac';
 sec.innerHTML=`<h3>Get an API key</h3><p class="dim">Did an AI ask for a key? Type its name above, or pick a group.</p><div class="ac-chips">${[...Object.keys(DATA),'My links'].map(c=>`<button data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="ac-safe">🔒 A key works like a password. Never post it publicly. Give an AI only a limited or test key, and delete it afterwards.</div>${cards.join('')}<p id="ac-none" class="dim">Nothing here yet. Add it below.</p><details class="card"><summary>➕ Add my own link</summary><label>Name<input id="ac-n"></label><label>Link<input id="ac-u" inputmode="url" placeholder="https://"></label><button data-add>Save link</button></details>`;
 find.after(sec);find.placeholder='What did the AI ask for? e.g. OpenAI';
 const show=()=>{const q=find.value.toLowerCase().replace(/\b(api|key|token)s?\b/g,'').trim().split(/\s+/).filter(Boolean);let any=0;
  sec.querySelectorAll('.ac-card').forEach(x=>{x.hidden=q.length?!q.every(w=>x.dataset.s.includes(w)):x.dataset.c!=cat;if(!x.hidden)any++});
  sec.querySelectorAll('[data-cat]').forEach(b=>b.classList.toggle('sel',!q.length&&b.dataset.cat==cat));$('#ac-none').hidden=!!any};
 find.addEventListener('input',show);
 sec.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();const d=hubGet();
  if(b.dataset.cat){cat=b.dataset.cat;find.value='';find.dispatchEvent(new Event('input',{bubbles:true}));return}
  if('add'in b.dataset){const n=$('#ac-n').value.trim(),u=$('#ac-u').value.trim();if(!n||!/^https:\/\/[^\s"<>]+\.[^\s"<>]+$/.test(u))return toast('Enter a name and a link that starts with https://',1);d.mine=[...(d.mine||[]),{n,u}];cat='My links';if(hubSet(d))hub()}
  if(b.dataset.drop){d.mine.splice(+b.dataset.drop,1);if(hubSet(d))hub()}};
 show()};
document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'app/css/pages/api-center.css?v=1'}));
})();
