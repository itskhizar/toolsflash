#!/usr/bin/env bash
# Creates a 2 GB swap file and configures vm.swappiness=10 on AlmaLinux 9 (2 GB RAM VPS).
# Run once as root: sudo bash deploy/scripts/setup-swap.sh
set -euo pipefail

SWAP_FILE="/swapfile"
SWAP_SIZE="2G"

if swapon --show | grep -q "${SWAP_FILE}"; then
  echo "Swap file ${SWAP_FILE} is already active."
else
  if [[ ! -f "${SWAP_FILE}" ]]; then
    echo "Allocating ${SWAP_SIZE} swap file at ${SWAP_FILE}..."
    fallocate -l "${SWAP_SIZE}" "${SWAP_FILE}" || dd if=/dev/zero of="${SWAP_FILE}" bs=1M count=2048 status=progress
    chmod 600 "${SWAP_FILE}"
    mkswap "${SWAP_FILE}"
  fi
  swapon "${SWAP_FILE}"
  if ! grep -q "^${SWAP_FILE} " /etc/fstab; then
    echo "${SWAP_FILE} none swap sw 0 0" >> /etc/fstab
  fi
fi

# Prefer RAM over swap unless memory pressure spikes
sysctl -w vm.swappiness=10
echo "vm.swappiness=10" > /etc/sysctl.d/99-toolsflash-swap.conf

echo "Swap setup complete:"
swapon --show
free -m
