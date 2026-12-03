const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");

async function smokeTest() {
    const browser = await chromium.launch({
        executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
        args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    });
    try {
        const page = await browser.newPage();
        await page.goto("http://127.0.0.1:8765/");
        assert.equal(await page.title(), "JMacify");
        await page.waitForFunction(() => !document.getElementById("loading_text"));

        // Use the production bootstrap and submit a job while its WASM is still loading.
        const assignments = await page.evaluate(() => new Promise((resolve, reject) => {
            const worker = createJmacifyWorker();
            const timer = setTimeout(() => finish(reject, "Worker did not finish"), 30000);
            function finish(callback, value) {
                clearTimeout(timer);
                worker.terminate();
                callback(value);
            }
            worker.onerror = event => finish(reject, event.message);
            worker.onmessage = ({data}) => {
                if (data.Error) finish(reject, data.Error);
                if (data.Done) finish(resolve, Array.from(data.Done.assignments));
            };
            const side = 16;
            const crop = { x: 0, y: 0, scale: 1 };
            const source = Array.from({length: side * side * 3}, (_, i) => i % 256);
            worker.postMessage({ Process: {
                source: { name: "test photo", width: side, height: side, source_img: source },
                settings: {
                    id: "360194e9-1b1c-45a0-bbef-53ed57645c22", name: "test photo",
                    proximity_importance: 2, algorithm: "Genetic", sidelen: side,
                    custom_target: null, target_crop_scale: crop, source_crop_scale: crop,
                },
            }});
        }));
        assert.equal(assignments.length, 256);
        assert.ok(assignments.some((source, destination) => source !== destination));
        assert.deepEqual(assignments.sort((a, b) => a - b), Array.from({length: 256}, (_, i) => i));
        console.log("Canvas initialized and a fresh image was rearranged by the built worker.");
    } finally {
        await browser.close();
    }
}

smokeTest().catch(error => { console.error(error); process.exitCode = 1; });
