#!/system/bin/sh
# ===================================================================
# AdrenoForge 8E — Android Root / Magisk / KernelSU KGSL GPU Tuner
# Target SoC : Qualcomm Snapdragon 8 Elite (SM8750 / Adreno 830)
# Profile    : Adreno 830 القياسي المتوازن (v800.14.0)
# Safety     : Checks node existence & writability before applying.
# Usage      : su -c "sh kgsl-adreno830-tune.sh" (or place in service.d)
# ===================================================================

KGSL="/sys/class/kgsl/kgsl-3d0"
DEVFREQ="$KGSL/devfreq"

write_node() {
  NODE="$1"
  VAL="$2"
  if [ -e "$NODE" ]; then
    chmod 644 "$NODE" 2>/dev/null
    echo "$VAL" > "$NODE" 2>/dev/null && echo "OK: $NODE -> $VAL" || echo "SKIP: $NODE"
  else
    echo "MISSING: $NODE"
  fi
}

if [ "$(id -u)" -ne 0 ]; then
  echo "ERROR: Root privileges required to write KGSL sysfs nodes."
  exit 1
fi

# 1. GPU Clock Bounds (Hz)
write_node "$KGSL/max_gpuclk" "960000000"
write_node "$DEVFREQ/max_freq" "960000000"
write_node "$DEVFREQ/min_freq" "320000000"

# 2. Governor & Power Level
write_node "$DEVFREQ/governor" "msm-adreno-tz"
write_node "$KGSL/default_pwrlevel" "1"
write_node "$KGSL/adrenoboost" "1"

# 3. Bus / Clock / Power Rail Locks
write_node "$KGSL/force_bus_on" "0"
write_node "$KGSL/force_clk_on" "0"
write_node "$KGSL/force_rail_on" "0"

# 4. Thermal Guard & Power Ceiling
# Target Thermal Ceiling: 46C | TDP Budget: 7.2W
write_node "$KGSL/throttling" "1"

# 5. Bypass Charging (if kernel supports battery bypass)
# Bypass charging disabled in profile

# 6. Heterogeneous CPU Physics Affinity Helper (Oryon V2 — All-Core Ready)
# Active Mask: 0xFF (All 8 Cores: 2 Prime + 6 Perf)
# Usage: pin_physics_pid <game_pid>
pin_physics_pid() {
  PID="$1"
  if [ -n "$PID" ] && command -v taskset >/dev/null 2>&1; then
    taskset -a -p 0xFF "$PID" && echo "OK: Pinned PID $PID across mask 0xFF (8 threads)"
  fi
}

echo "[AdrenoForge 8E] Applied Adreno 830 tuning profile."
