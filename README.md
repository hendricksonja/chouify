# JMacify

Watch a cat's pixels move into a portrait of John MacArthur. Select **JMacify your photo** to try another picture. Adjust the square crop, then select **start!**. Image processing runs in your browser.

![Cat transformed into John MacArthur](presets/cat/output.png)

## Preview on your computer

1. Open the **Web preview** run in the repository’s **Actions** tab.
2. Download the **jmacify-web** artifact and extract it.
3. In the extracted folder containing `index.html`, run `python -m http.server 8000 --bind 127.0.0.1`.
4. Open <http://127.0.0.1:8000/>. Press Ctrl+C in the terminal to stop the server.

## Build from source

Install Rust and Trunk, then run `trunk serve --release --open` from the repository root. The included Rust toolchain configuration selects the WebAssembly target. To build the native application, run `cargo run --release`.

## Adjust the transformation

The default uses a 128 × 128 grid and a proximity importance of 2. A lower proximity lets colors move farther to match the target. A higher proximity keeps more of the source's original shapes. The fast algorithm is the default. The optimal algorithm can take much longer.

## Credits

JMacify adapts [Obamify by Spu7Nix](https://github.com/Spu7Nix/obamify). The upstream software is distributed under the [MIT license](LICENSE).
