#!/usr/bin/env python3
"""Limits a VK-GL-CTS checkout to the test groups in pick-cases.py, which cuts the
build and the APK to a fraction. Usage: trim-cts.py <VK-GL-CTS> (run once)"""
import re, sys

GROUPS = ('memory pipeline glsl renderpasses ubo ssbo query_pool draw compute '
          'synchronization synchronization2 subgroups memory_model api image texture').split()
LIBS = ('pipeline shaderrender shaderexecutor memory ubo ssbo query-pool draw compute synchronization '
        'render-pass subgroups memory-model api image texture ycbcr wsi custom-instances-devices-util').split()
root = sys.argv[1] + '/external/vulkancts/modules/vulkan/'

path = root + 'vktTestPackage.cpp'
lines = open(path).read().split('\n')
start = next(i for i, l in enumerate(lines) if 'addRootChild("info"' in l)
end = next(i for i, l in enumerate(lines) if 'Reconvergence::createTestsExperimental' in l)
kept = []
for i, line in enumerate(lines):
    group = re.search(r'addRootChild\("(\w+)"', line)
    if start <= i <= end and group and group.group(1) not in GROUPS:
        continue
    if start <= i <= end and 'cts_amber::createAmberDepthGroup' in line:
        continue
    if 'glslTests->addChild(cts_amber::' in line or 'createBFloat16Tests' in line:
        continue
    kept.append(line)
open(path, 'w').write('\n'.join(kept))

path = root + 'CMakeLists.txt'
text = open(path).read()
a, b = text.index('set(DEQP_VK_LIBS'), text.index('set(DEQP_VKSC_LIBS')
block = '\n'.join(l for l in text[a:b].split('\n')
                  if not l.strip().startswith('deqp-vk-') or l.strip()[8:] in LIBS)
# shared helpers that used to come in through the removed groups
helpers = 'list(APPEND DEQP_VK_LIBS\n\tdeqp-vk-amber\n\tdeqp-vk-shader-object-util\n\tdeqp-vk-util\n'
assert block.count('list(APPEND DEQP_VK_LIBS\n') == 1
block = block.replace('list(APPEND DEQP_VK_LIBS\n', helpers)
open(path, 'w').write(text[:a] + block + text[b:])
