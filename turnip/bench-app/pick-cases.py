#!/usr/bin/env python3
"""Picks a fixed, mixed sample of the official Vulkan tests for the phone.
Usage: pick-cases.py <VK-GL-CTS>/external/vulkancts/mustpass/main/vk-default [textures] > cases.txt
Groups were chosen for what our patches touch: loops and predicates, render
passes, and memory types. The order is mixed so any prefix is representative."""
import pathlib, random, re, sys

SAMPLE = {  # list file or folder: [(name prefix, how many)]
    'glsl.txt': [('glsl.loops', 500), ('glsl.switch', 100), ('glsl.discard', 60), ('glsl.return', 60),
                 ('glsl.indexing', 150), ('glsl.atomic_operations', 100), ('glsl.', 400)],
    'memory.txt': [('memory.', 700)],
    'memory-model.txt': [('memory_model.', 350)],
    'subgroups.txt': [('subgroups.', 900)],
    'compute.txt': [('compute.', 900)],
    'renderpasses.txt': [('renderpasses.renderpass1', 450), ('renderpasses.renderpass2', 450),
                         ('renderpasses.dynamic_rendering', 700)],
    'pipeline/monolithic': [('pipeline.monolithic.', 1200)],
    'draw.txt': [('draw.', 600)],
    'ssbo.txt': [('ssbo.', 400)],
    'ubo.txt': [('ubo.', 300)],
    'query-pool.txt': [('query_pool.', 400)],
    'synchronization.txt': [('synchronization.', 400)],
    'synchronization2.txt': [('synchronization2.', 300)],
}
# Textures, chosen after a game showed corrupted ones that the list above could not catch:
# compressed formats, views of them as plain integers (how emulators upload), and copies.
TEXTURES = {
    'texture.txt': [('texture.compressed.', 900), ('texture.compressed_3D.', 200), ('texture.mipmap.', 250),
                    ('texture.filtering.', 500), ('texture.swizzle.', 250), ('texture.', 250)],
    'image/texel-view-compatible.txt': [('image.texel_view_compatible.compute.', 900),
                                        ('image.texel_view_compatible.', 300)],
    'image/format-reinterpret.txt': [('image.', 350)],
    'image/mutable.txt': [('image.', 350)],
    'image/extended-usage-bit-compatibility.txt': [('image.', 100)],
    'image/load-store.txt': [('image.', 300)],
    'image/load-store-lod.txt': [('image.', 150)],
    'image/store.txt': [('image.', 100)],
    'image/astc-decode-mode.txt': [('image.', 164)],
    'image/subresource-layout.txt': [('image.', 100)],
    'image/2d-array-compatible.txt': [('image.', 24)],
    'image/general-layout.txt': [('image.', 29)],
    'image/sample-texture.txt': [('image.', 100)],
    'api.txt': [('api.copy_and_blit.core.image_to_image.', 700), ('api.copy_and_blit.core.buffer_to_image.', 150),
                ('api.copy_and_blit.core.image_to_buffer.', 150), ('api.copy_and_blit.core.blit_image.', 300)],
}
# Features this GPU or a headless run does not have, and tests that need gigabytes or minutes.
SKIP = re.compile(r'ray_|raytracing|mesh|_task|shader_object|video|swapchain|wsi|device_group|sparse|protected|'
                  r'cooperative|tensor|data_graph|dgc|device_generated|graphicsfuzz|amber|'
                  r'allocation\.random|\.max_|large|stress|exceed|disjoint_buffers|framebuffer\.')
root = pathlib.Path(sys.argv[1])
rng = random.Random(830)
picked = set()
for name, wants in (TEXTURES if sys.argv[2:] == ['textures'] else SAMPLE).items():
    path = root / name
    files = sorted(path.rglob('*.txt')) if path.is_dir() else [path]
    cases = [c for f in files for c in f.read_text().split() if not SKIP.search(c)]
    for prefix, count in wants:
        pool = [c for c in cases if c.startswith('dEQP-VK.' + prefix) and c not in picked]
        got = rng.sample(pool, min(count, len(pool)))
        print(f'{prefix}: {len(got)} of {len(pool)}', file=sys.stderr)
        picked.update(got)
order = sorted(picked)
rng.shuffle(order)
print('\n'.join(order))
