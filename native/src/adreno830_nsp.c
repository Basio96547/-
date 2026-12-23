#include "adreno830_driver.h"

#include <ctype.h>
#include <dirent.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct {
    const char *title_id;
    const char *name;
    uint8_t     unaligned_store;
    uint8_t     nolrzfc;
    uint8_t     astc_decode;
} af_db_game_t;

static const af_db_game_t SWITCH_DB[] = {
    { "0100F2C0115B6000", "The Legend of Zelda: Tears of the Kingdom", 1, 0, 1 },
    { "01007EF00011E000", "The Legend of Zelda: Breath of the Wild",   1, 0, 1 },
    { "0100A3D008C5C000", "Pokemon Scarlet",                           0, 1, 1 },
    { "01008F6008C5E000", "Pokemon Violet",                            0, 1, 1 },
    { "0100000000010000", "Super Mario Odyssey",                       0, 0, 1 },
    { "0100152000022000", "Mario Kart 8 Deluxe",                       0, 0, 1 },
    { "01006A800016E000", "Super Smash Bros. Ultimate",                1, 0, 1 },
    { "01009AA000FAA000", "Hollow Knight",                             0, 0, 0 },
    { "01006F8002326000", "Animal Crossing: New Horizons",             0, 0, 1 },
    { "010028600EBDA000", "Super Mario 3D World + Bowser's Fury",      0, 0, 1 },
    { "010015100B514000", "Super Mario Bros. Wonder",                  0, 0, 1 },
    { "010074F013262000", "Xenoblade Chronicles 3",                    1, 1, 1 },
};

static uint32_t read_u32_le(const uint8_t *p) {
    return (uint32_t)p[0] | ((uint32_t)p[1] << 8) | ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

static uint64_t read_u64_le(const uint8_t *p) {
    return (uint64_t)read_u32_le(p) | ((uint64_t)read_u32_le(p + 4) << 32);
}

static void write_u32_le(uint8_t *p, uint32_t v) {
    p[0] = (uint8_t)(v & 0xFFu);
    p[1] = (uint8_t)((v >> 8) & 0xFFu);
    p[2] = (uint8_t)((v >> 16) & 0xFFu);
    p[3] = (uint8_t)((v >> 24) & 0xFFu);
}

static void write_u64_le(uint8_t *p, uint64_t v) {
    write_u32_le(p, (uint32_t)(v & 0xFFFFFFFFu));
    write_u32_le(p + 4, (uint32_t)(v >> 32));
}

static int is_hex_str(const char *s, size_t n) {
    for (size_t i = 0; i < n; ++i) {
        if (!isxdigit((unsigned char)s[i])) return 0;
    }
    return 1;
}

static void extract_title_id_upper(const char *src, char out[17]) {
    if (!src || out[0] != '\0') return;
    size_t len = strlen(src);
    if (len < 16) return;
    for (size_t i = 0; i + 16 <= len; ++i) {
        if (src[i] == '0' && src[i + 1] == '1' && is_hex_str(src + i, 16)) {
            for (int k = 0; k < 16; ++k) {
                out[k] = (char)toupper((unsigned char)src[i + k]);
            }
            out[16] = '\0';
            return;
        }
    }
}

static int has_suffix_ci(const char *s, const char *suffix) {
    size_t sl = strlen(s);
    size_t xl = strlen(suffix);
    if (sl < xl) return 0;
    for (size_t i = 0; i < xl; ++i) {
        if (tolower((unsigned char)s[sl - xl + i]) != tolower((unsigned char)suffix[i])) return 0;
    }
    return 1;
}

AF_API af_pkg_kind_t af_nsp_detect_kind(const char *title_id) {
    if (!title_id || strlen(title_id) != 16) return AF_PKG_UNKNOWN;
    uint64_t val = strtoull(title_id, NULL, 16);
    uint64_t low = val & 0xFFFull;
    if (low == 0x000ull) return AF_PKG_BASE;
    if (low == 0x800ull) return AF_PKG_UPDATE;
    return AF_PKG_DLC;
}

AF_API int af_nsp_parse_pfs0(const uint8_t *buf, size_t buf_len,
                             const char *filename, af_nsp_info_t *out) {
    if (!buf || !out || buf_len < 16) return -1;
    memset(out, 0, sizeof(*out));

    if (memcmp(buf, "PFS0", 4) != 0) {
        extract_title_id_upper(filename, out->title_id);
        return -2; /* Not a valid PFS0 container header */
    }

    uint32_t file_count  = read_u32_le(buf + 4);
    uint32_t strtab_size = read_u32_le(buf + 8);
    if (file_count > 4096 || strtab_size > 1024 * 1024) return -3;

    size_t entries_off = 16;
    size_t strtab_off  = entries_off + (size_t)file_count * 24u;
    if (strtab_off + strtab_size > buf_len) return -4;

    out->valid_pfs0 = 1;
    uint32_t keep = (file_count < AF_NSP_MAX_ENTRIES) ? file_count : AF_NSP_MAX_ENTRIES;
    out->entry_count = keep;

    for (uint32_t i = 0; i < keep; ++i) {
        const uint8_t *ep = buf + entries_off + (size_t)i * 24u;
        uint64_t data_off = read_u64_le(ep);
        uint64_t data_sz  = read_u64_le(ep + 8);
        uint32_t name_off = read_u32_le(ep + 16);

        out->entries[i].offset = data_off;
        out->entries[i].size = data_sz;

        if (name_off < strtab_size) {
            size_t max_copy = strtab_size - name_off;
            if (max_copy >= sizeof(out->entries[i].name)) {
                max_copy = sizeof(out->entries[i].name) - 1;
            }
            const char *name_ptr = (const char *)(buf + strtab_off + name_off);
            strncpy(out->entries[i].name, name_ptr, max_copy);
            out->entries[i].name[max_copy] = '\0';
        }

        if (has_suffix_ci(out->entries[i].name, ".nca")) out->nca_count++;
        if (has_suffix_ci(out->entries[i].name, ".tik")) out->tik_count++;
        if (out->title_id[0] == '\0') {
            extract_title_id_upper(out->entries[i].name, out->title_id);
        }
    }

    if (out->title_id[0] == '\0') {
        extract_title_id_upper(filename, out->title_id);
    }

    out->kind = af_nsp_detect_kind(out->title_id);

    /* Match base title ID (mask off update/DLC low 12 bits) */
    if (strlen(out->title_id) == 16) {
        uint64_t id_val = strtoull(out->title_id, NULL, 16);
        uint64_t base_id = id_val & ~0x1FFFull;
        char base_hex[17];
        snprintf(base_hex, sizeof(base_hex), "%016llX", (unsigned long long)base_id);

        size_t db_len = sizeof(SWITCH_DB) / sizeof(SWITCH_DB[0]);
        for (size_t i = 0; i < db_len; ++i) {
            uint64_t db_val = strtoull(SWITCH_DB[i].title_id, NULL, 16);
            if ((db_val & ~0x1FFFull) == base_id) {
                out->matched_db = 1;
                strncpy(out->game_title, SWITCH_DB[i].name, sizeof(out->game_title) - 1);
                out->needs_unaligned_store = SWITCH_DB[i].unaligned_store;
                out->needs_nolrzfc = SWITCH_DB[i].nolrzfc;
                out->needs_astc_decode = SWITCH_DB[i].astc_decode;
                break;
            }
        }
        (void)base_hex;
    }

    if (!out->matched_db) {
        strncpy(out->game_title, filename ? filename : "Unknown NSP", sizeof(out->game_title) - 1);
        out->needs_astc_decode = 1;
    }

    return 0;
}

AF_API int af_nsp_apply_unified_profile(const af_nsp_info_t *games, size_t count,
                                        af_driver_config_t *cfg) {
    if (!games || !cfg || count == 0) return -1;

    cfg->backend = AF_BACKEND_TURNIP_A8XX;
    cfg->render_path = AF_RENDER_GMEM_FORCED;
    cfg->ubwc_enabled = 1;
    cfg->lrz_enabled = 1;
    cfg->concurrent_binning = 1;
    cfg->compiler_threads = AF_CPU_CORE_COUNT;
    cfg->physics_target = AF_PHYSICS_CPU_ALL_CORES;
    cfg->physics_cpu_mask = AF_CPU_MASK_ALL;
    cfg->physics_threads = AF_CPU_CORE_COUNT;
    cfg->gpu_render_isolation = 1;

    cfg->tu_flags |= AF_TU_GMEM | AF_TU_NOCONFORM | AF_TU_DYNAMIC | AF_TU_HIPRIO;
    cfg->tu_flags &= ~(AF_TU_SYSMEM | AF_TU_NOBIN | AF_TU_FLUSHALL | AF_TU_NOUBWC | AF_TU_NOLRZ);

    for (size_t i = 0; i < count; ++i) {
        if (games[i].needs_unaligned_store) cfg->tu_flags |= AF_TU_UNALIGNED_STORE;
        if (games[i].needs_nolrzfc)         cfg->tu_flags |= AF_TU_NOLRZFC;
        if (games[i].needs_astc_decode)     cfg->fd_features |= AF_FD_ASTC_DECODE;
    }

    return 0;
}

AF_API int af_nsp_scan_directory(const char *dir_path, af_driver_config_t *cfg,
                                 af_nsp_info_t *out_games, size_t max_games) {
    if (!dir_path || !cfg) return -1;
    DIR *dir = opendir(dir_path);
    if (!dir) return -2;

    uint8_t *hdr = (uint8_t *)malloc(65536);
    if (!hdr) {
        closedir(dir);
        return -3;
    }

    af_nsp_info_t local_games[64];
    size_t cap = out_games ? max_games : 64;
    if (!out_games && cap > 64) cap = 64;
    af_nsp_info_t *target = out_games ? out_games : local_games;

    size_t found = 0;
    struct dirent *de;
    char full_path[1024];

    while ((de = readdir(dir)) != NULL && found < cap) {
        if (!has_suffix_ci(de->d_name, ".nsp")) continue;
        snprintf(full_path, sizeof(full_path), "%s/%s", dir_path, de->d_name);
        FILE *fp = fopen(full_path, "rb");
        if (!fp) continue;
        size_t nread = fread(hdr, 1, 65536, fp);
        fclose(fp);
        if (nread < 16) continue;

        af_nsp_info_t info;
        if (af_nsp_parse_pfs0(hdr, nread, de->d_name, &info) == 0) {
            target[found++] = info;
        }
    }

    free(hdr);
    closedir(dir);

    if (found > 0) {
        af_nsp_apply_unified_profile(target, found, cfg);
    }
    return (int)found;
}

AF_API size_t af_nsp_build_synthetic_pfs0(const char *const *names,
                                          const uint64_t *sizes,
                                          size_t count,
                                          uint8_t *out,
                                          size_t out_cap) {
    if (!names || !sizes || !out || count == 0) return 0;

    size_t strtab_size = 0;
    for (size_t i = 0; i < count; ++i) {
        strtab_size += strlen(names[i]) + 1;
    }
    size_t padded_strtab = (strtab_size + 7u) & ~7u;
    size_t total = 16u + count * 24u + padded_strtab;
    if (total > out_cap) return 0;

    memset(out, 0, total);
    memcpy(out, "PFS0", 4);
    write_u32_le(out + 4, (uint32_t)count);
    write_u32_le(out + 8, (uint32_t)padded_strtab);
    write_u32_le(out + 12, 0);

    size_t str_cursor = 0;
    uint64_t data_cursor = 0;
    size_t strtab_off = 16u + count * 24u;

    for (size_t i = 0; i < count; ++i) {
        uint8_t *ep = out + 16u + i * 24u;
        write_u64_le(ep, data_cursor);
        write_u64_le(ep + 8, sizes[i]);
        write_u32_le(ep + 16, (uint32_t)str_cursor);
        write_u32_le(ep + 20, 0);

        size_t nlen = strlen(names[i]) + 1;
        memcpy(out + strtab_off + str_cursor, names[i], nlen);
        str_cursor += nlen;
        data_cursor += sizes[i];
    }

    return total;
}
