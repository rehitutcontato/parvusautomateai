const { spawn } = require('child_process');
const http = require('http');

async function main() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const userDataDir = "C:\\Users\\55199\\AppData\\Local\\Temp\\chrome-debug-" + Date.now();

  console.log("Starting Chrome Headless...");
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9222',
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    'about:blank'
  ], { detached: false });

  chrome.on('error', (err) => console.error("Chrome spawn error:", err));

  // Wait for port 9222 to be ready
  let target = null;
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 300));
    try {
      const res = await fetch('http://127.0.0.1:9222/json/list');
      const list = await res.json();
      if (list && list.length > 0) {
        target = list[0];
        break;
      }
    } catch (e) {
      // retry
    }
  }

  if (!target || !target.webSocketDebuggerUrl) {
    console.error("Could not find Chrome debug target!");
    chrome.kill();
    return;
  }

  console.log("Connected to Chrome! Debugger URL:", target.webSocketDebuggerUrl);

  const WebSocket = (globalThis.WebSocket) || require('ws');
  const ws = new WebSocket(target.webSocketDebuggerUrl);

  ws.on('open', () => {
    console.log("WebSocket open. Enabling domains...");
    let id = 1;
    const send = (method, params = {}) => {
      ws.send(JSON.stringify({ id: id++, method, params }));
    };

    send('Page.enable');
    send('Runtime.enable');
    send('Console.enable');
    send('Log.enable');

    // Emulate localStorage state before navigating if desired
    // Then navigate
    setTimeout(() => {
      console.log("Navigating to https://parvusautomateai2.vercel.app ...");
      send('Page.navigate', { url: 'https://parvusautomateai2.vercel.app' });
    }, 500);

    // Timeout after 15s
    setTimeout(async () => {
      console.log("Test finished.");
      ws.close();
      chrome.kill();
      process.exit(0);
    }, 12000);
  });

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      if (msg.method === 'Runtime.exceptionThrown') {
        console.error("\n❌ [PAGE EXCEPTION]:", JSON.stringify(msg.params.exceptionDetails, null, 2));
      } else if (msg.method === 'Console.messageAdded') {
        console.log(`[Console ${msg.params.message.level}]:`, msg.params.message.text);
      } else if (msg.method === 'Runtime.consoleAPICalled') {
        const args = msg.params.args.map(a => a.value || a.description || JSON.stringify(a)).join(' ');
        console.log(`[Runtime.console ${msg.params.type}]:`, args);
      }
    } catch (e) {
      console.error(e);
    }
  });
}

main().catch(console.error);
