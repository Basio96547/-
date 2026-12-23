#!/usr/bin/env python3
"""Picks a fixed, mixed sample of the official Vulkan tests for the phone.
Usage: pick-cases.py <VK-GL-CTS>/external/vulkancts/mustpass/main/vk-default > cases.txt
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
# Features this GPU or a headless run does not have, and tests that need gigabytes or minutes.
SKIP = re.compile(r'ray_|raytracing|mesh|_task|shader_object|video|swapchain|wsi|device_group|sparse|protected|'
                  r'cooperative|tensor|data_graph|dgc|device_generated|graphicsfuzz|amber|'
                  r'allocation\.random|\.max_|large|stress|exceed|disjoint_buffers|framebuffer\.')
root = pathlib.Path(sys.argv[1])
rng = random.Random(830)
picked = set()
for name, wants in SAMPLE.items():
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
