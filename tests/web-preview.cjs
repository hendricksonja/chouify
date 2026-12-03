const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");

async function transform(page, portrait) {
    return page.evaluate(async portrait => {
        const side = 16;
        let width = side, height = side;
        let pixels;
        if (portrait) {
            const image = new Image();
            image.src = "data:image/png;base64," + portrait;
            await image.decode();
            width = image.naturalWidth;
            height = image.naturalHeight;
            const ctx = new OffscreenCanvas(width, height).getContext("2d");
            ctx.drawImage(image, 0, 0);
            const rgba = ctx.getImageData(0, 0, width, height).data;
            pixels = Array.from(rgba).filter((_, index) => index % 4 !== 3);
        } else {
            pixels = Array.from({length: side * side * 3}, (_, i) => i % 256);
        }
        return new Promise((resolve, reject) => {
            const worker = createChouifyWorker();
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
            const crop = { x: 0, y: 0, scale: 1 };
            worker.postMessage({ Process: {
                source: { name: "test photo", width, height, source_img: pixels },
                settings: {
                    id: "360194e9-1b1c-45a0-bbef-53ed57645c22", name: "test photo",
                    proximity_importance: 2, algorithm: "Genetic", sidelen: side,
                    custom_target: null, target_crop_scale: crop, source_crop_scale: crop,
                },
            }});
        });
    }, portrait);
}

async function smokeTest() {
    const browser = await chromium.launch({
        executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
        args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    });
    try {
        const page = await browser.newPage();
        await page.goto("http://127.0.0.1:8765/");
        assert.equal(await page.title(), "Chouify");
        await page.waitForFunction(() => !document.getElementById("loading_text"));

        const identity = Array.from({length: 256}, (_, i) => i);
        const fresh = await transform(page, null);
        assert.notDeepEqual(fresh, identity);
        assert.deepEqual([...fresh].sort((a, b) => a - b), identity);

        // With the target portrait as the source, every pixel starts in its optimal position.
        const portrait = readFileSync("src/app/calculate/target256.png").toString("base64");
        assert.deepEqual(await transform(page, portrait), identity);
        console.log("Canvas loaded, fresh pixels rearranged, and the built-in target matched Abner Chou.");
    } finally {
        await browser.close();
    }
}

smokeTest().catch(error => { console.error(error); process.exitCode = 1; });
