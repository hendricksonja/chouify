const params = new URL(self.location.href).searchParams;
const pending = [];
self.onmessage = event => pending.push(event);

const { default: init } = await import(params.get("module"));
await init({ module_or_path: params.get("wasm") });

// Rust has now installed its handler. Replay messages received during startup.
for (const event of pending) self.onmessage(event);
