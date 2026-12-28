# Vehicle surface sources

The 25 cars, 12 motorcycles, 9 planes and 3 helicopters retain their Sculta geometry. These are shared photo-derived surface maps. No vehicle body was reconstructed by photogrammetry. The precise capture rig is unverified.

* Green Metal Rust by Rob Tuytel, [Poly Haven](https://polyhaven.com/a/green_metal_rust), CC0. The finish maps preserve the original vehicle paint through a neutral high-value colour multiplier. GL normals and roughness retain small imperfections.
* Rust Coarse 01 photographed by Dimitrios Savva and processed by Rico Cilliers, [Poly Haven](https://polyhaven.com/a/rust_coarse_01), CC0. The alloy maps are used at low strength on rims and dark trim.

The [CC0 source mirror](https://github.com/OmniTender-Systems/game-visual-assets/tree/8d5e1881b519d2f1f7573cebf9a86798067d149a/vendor/polyhaven) contains the 1K JPEG inputs. The six 512px derivatives here are embedded by running `python apply_surfaces.py` from the project root after the geometry build. Use `node verify-finishes.cjs` with @napi-rs/canvas to check decoding, bindings and UV counts. No external HTTP requests are needed at play time.

To regenerate the JPEGs, place the six original files together, verify their Git blob hashes below and run `sh surface-pack.sh` in that directory with ImageMagick. Copy the six finish and alloy files into fleet-textures.
- green_metal_rust_diffuse_1k.jpg  9047f67af9a818f68cef935e8f503afd2d80b940
- green_metal_rust_nor_gl_1k.jpg  5f0bf980bd951a0d6c79a7a6bce4ec6a330263c3
- green_metal_rust_rough_1k.jpg  f11c470808294417be9c07630fc2d616e977a79a
- rust_coarse_01_diffuse_1k.jpg  683c4b17ab4ef3fd8b2be9fa27f8cd87d5a1c370
- rust_coarse_01_nor_gl_1k.jpg  cc47e2bde9eb2c338c7e9d88899531da8bab033c
- rust_coarse_01_rough_1k.jpg  b895ec9f59e25228e5d556012502b719801f00c0
