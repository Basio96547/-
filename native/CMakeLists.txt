cmake_minimum_required(VERSION 3.22)
project(adrenoforge8e_native LANGUAGES C)

set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
set(CMAKE_C_VISIBILITY_PRESET hidden)

if(ANDROID)
  add_compile_options(-O3 -march=armv8.7-a+fp16+bf16+i8mm+dotprod+crypto -Wall -Wextra -Werror=implicit-function-declaration)
  add_link_options(-Wl,-z,max-page-size=16384 -Wl,--gc-sections)
else()
  add_compile_options(-O2 -Wall -Wextra -Werror=implicit-function-declaration)
endif()

include_directories(${CMAKE_CURRENT_SOURCE_DIR}/include)

# 1. Core Snapdragon 8 Elite scheduler & conflict sanitizer (.so)
add_library(adreno830_sched SHARED src/adreno830_sched.c)

# 2. Binary PFS0 (.nsp) header parser & unified Turnip profile builder (.so)
add_library(adreno830_nsp SHARED src/adreno830_nsp.c)
target_link_libraries(adreno830_nsp PRIVATE adreno830_sched)

# 3. Vulkan ICD wrapper library chaining to libvulkan_freedreno.so (.so)
add_library(adrenoforge_icd SHARED src/vulkan_icd_shim.c)
target_link_libraries(adrenoforge_icd PRIVATE adreno830_nsp adreno830_sched dl)

# 4. Native CLI diagnostic & NSP scanner binary
add_executable(adrenoforge_cli src/adrenoforge_cli.c)
target_link_libraries(adrenoforge_cli PRIVATE adrenoforge_icd adreno830_nsp adreno830_sched dl)

# 5. Native C verification test runner (host build only)
if(NOT ANDROID)
  enable_testing()
  add_executable(test_native tests/test_native.c)
  target_link_libraries(test_native PRIVATE adreno830_sched adreno830_nsp adrenoforge_icd dl)
  add_test(NAME adrenoforge_native_suite COMMAND test_native)
endif()
