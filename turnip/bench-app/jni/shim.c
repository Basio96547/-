/* Lets dEQP-VK open a Turnip library, which exports only the Android HMI symbol.
 * TURNIP_LIB names the driver, TURNIP_HARDWARE the libhardware.so it needs. */
#include <dlfcn.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <vulkan/vulkan.h>
#ifdef __ANDROID__
#include <hardware/hwvulkan.h>
#endif

static PFN_vkGetInstanceProcAddr open_driver(void) {
   const char *hardware = getenv("TURNIP_HARDWARE"), *lib = getenv("TURNIP_LIB");
   if (hardware && !dlopen(hardware, RTLD_NOW | RTLD_GLOBAL)) fprintf(stderr, "shim: %s\n", dlerror());
   void *so = lib ? dlopen(lib, RTLD_NOW | RTLD_LOCAL) : NULL;
   if (!so) {
      fprintf(stderr, "shim: %s\n", lib ? dlerror() : "TURNIP_LIB is not set");
      exit(3);
   }
#ifdef __ANDROID__
   struct hw_module_t *mod = dlsym(so, "HMI");
   struct hw_device_t *dev = NULL;
   if (!mod || mod->methods->open(mod, HWVULKAN_DEVICE_0, &dev)) {
      fprintf(stderr, "shim: no usable HMI\n");
      exit(3);
   }
   return ((hwvulkan_device_t *)dev)->GetInstanceProcAddr;
#else
   return (PFN_vkGetInstanceProcAddr)dlsym(so, "vk_icdGetInstanceProcAddr");
#endif
}

/* The Android loader answers these two itself; drivers do not have them. */
static VKAPI_ATTR VkResult VKAPI_CALL instance_layers(uint32_t *count, VkLayerProperties *p) {
   (void)p;
   *count = 0;
   return VK_SUCCESS;
}
static VKAPI_ATTR VkResult VKAPI_CALL device_layers(VkPhysicalDevice d, uint32_t *count, VkLayerProperties *p) {
   (void)d;
   return instance_layers(count, p);
}

VKAPI_ATTR PFN_vkVoidFunction VKAPI_CALL vkGetInstanceProcAddr(VkInstance instance, const char *name) {
   static PFN_vkGetInstanceProcAddr driver;
   if (!driver) driver = open_driver();
   if (!strcmp(name, "vkGetInstanceProcAddr")) return (PFN_vkVoidFunction)vkGetInstanceProcAddr;
   PFN_vkVoidFunction f = driver(instance, name);
   if (!f && !strcmp(name, "vkEnumerateInstanceLayerProperties")) return (PFN_vkVoidFunction)instance_layers;
   if (!f && !strcmp(name, "vkEnumerateDeviceLayerProperties")) return (PFN_vkVoidFunction)device_layers;
   return f;
}
