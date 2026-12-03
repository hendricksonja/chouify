# Chouify

Watch a cat's pixels move into a portrait of Abner Chou. Select **Chouify your photo** to try another picture. Adjust the square crop, then select **start!**. Image processing runs in your browser.

![Cat transformed into Abner Chou](presets/cat/output.png)

## Preview on your computer

1. Open the **Web preview** run in the repository’s **Actions** tab.
2. Download the **chouify-web** artifact and extract it.
3. On Windows, double-click **Start Chouify.cmd**. It uses your existing Python 3 installation and opens <http://127.0.0.1:8767/> in your default browser.
4. Press Ctrl+C in the terminal to stop. On other platforms, run `python3 Start-Chouify.py` from the extracted folder.

## Build from source

Install Rust and Trunk, then run `trunk serve --release --open` from the repository root. The included Rust toolchain configuration selects the WebAssembly target. To build the native application, run `cargo run --release`.

## Adjust the transformation

The default uses a 128 × 128 grid and a proximity importance of 2. A lower proximity lets colors move farther to match the target. A higher proximity keeps more of the source's original shapes. The fast algorithm is the default. The optimal algorithm can take much longer.

## Credits

Chouify is based on [JMacify](https://github.com/hendricksonja/jmacify), an adaptation of [Obamify by Spu7Nix](https://github.com/Spu7Nix/obamify). The upstream software is distributed under the [MIT license](LICENSE).
