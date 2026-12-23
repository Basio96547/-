#!/usr/bin/env bash
# ===================================================================
# AdrenoForge 8E — Ultra-Tuned Mesa Turnip A830 GPU Environment
# Profile     : Adreno 830 القياسي المتوازن (v800.14.0)
# Author      : AdrenoForge Lab
# Backend     : Qualcomm Proprietary v800+
# Mesa Branch : turnip_a8xx_exp | Slice: auto_sliced | UBWC: ubwc_v5
# ===================================================================

export ADRENO_DRIVER_PROFILE="Adreno 830 القياسي المتوازن"
export MESA_LOADER_DRIVER_OVERRIDE="kgsl"
export TU_DEBUG="noconform,gmem,hiprio"
export FD_DEV_FEATURES="enable_tp_ubwc_flag_hint=1:has_hw_multiview=1:has_fs_tex_prefetch=1:has_sampler_astc_decode_mode=1:has_lrz_dir_tracking=1:has_z24uint_s8uint=1:has_8bit_ubo=1"
export IR3_SHADER_DEBUG=""
export TU_BREADCRUMBS="0"
export MESA_VK_WSI_PRESENT_MODE="mailbox"
export MESA_SHADER_CACHE_DISABLE="false"
export MESA_SHADER_CACHE_MAX_SIZE="4G"
export MESA_GL_VERSION_OVERRIDE="4.6COMPAT"
export MESA_GLES_VERSION_OVERRIDE="3.2"

# Adreno 830 Turnip Subsystem Directives
export TU_LRZ_MODE="full_fast_clear"
export TU_DESCRIPTOR_MODE="descriptor_buffer"
export TU_UBWC_PROFILE="ubwc_v5"
export TU_SLICE_STRATEGY="auto_sliced"
export TU_CONCURRENT_BINNING="1"
export TU_VRS_TIER="tier2_auto"
export IR3_BINDLESS_TEX="1"

# Vulkan Extension Overrides
export ADRENO_VK_EXT_LIST="VK_KHR_shader_float16_int8,VK_KHR_dynamic_rendering,VK_KHR_push_descriptor,VK_EXT_graphics_pipeline_library,VK_EXT_depth_clip_enable"
export TU_ENABLE_DESCRIPTOR_BUFFER="0"

# DXVK / VKD3D Translation Layer
export DXVK_ASYNC="1"
export DXVK_STATE_CACHE="1"
export DXVK_FRAME_RATE="90"
export DXVK_CONFIG="dxgi.maxFrameRate=90;d3d11.maxFeatureLevel=12_1;dxvk.numCompilerThreads=8;d3d11.invariantPosition=True;dxgi.enableDummyCompositionSwapchain=False"
export VKD3D_CONFIG="nodxr"
# VKD3D stack inactive
export VKD3D_SHADER_CACHE_PATH="${HOME}/.cache/vkd3d_a830"
# Zink inactive

# Heterogeneous Scheduler (CPU Physics / GPU Graphics / NPU Hexagon HTP)
export ADRENO_HETERO_PHYSICS="cpu_prime_perf"
export CPU_PHYSICS_THREADS="8"
export CPU_PHYSICS_AFFINITY="0xFF"
export CPU_ALL_CORES_BALANCE="1"
export OMP_NUM_THREADS="8"
export MESA_GLTHREAD="true"
export GPU_RENDER_ISOLATION="1"
export QNN_HTP_ENABLE="1"
export QNN_PRECISION="mixed_int8_fp16"
export QNN_UPSCALING="1"
export QNN_FRAME_ASSIST="1"
export QNN_SHADER_PREFETCH="1"
export QNN_AUDIO_DSP="1"
export QNN_THERMAL_AI="1"

# Target Anisotropy: 8x | Resolution Scale: 1.00x

echo "[AdrenoForge 8E] Turnip A830 ultra environment loaded."
