> Snapshot of projects/fog-crypto-core/README.md — 28 Nov 2026

# Fog-Crypto Core — FPGA hardware accelerator

**HW/SW co-design** module dedicated to offloading critical computations and securing IoT
nodes. Positioning: data integrity **at the source** for sensitive industrial infrastructures.

## Project card

- **Developed by**: Helveticore OÜ Estonia.
- **Maturity**: CMMI Level 3 (Defined) — framework [`process/cmmi-charter.md`](../../process/cmmi-charter.md).

## Impact KPIs

- Main gateway CPU load **divided by 10** (hardware offload).
- Stream encryption / processing **at line rate**.

## Sub-projects (src/)

- `src/rtl/` — optimized logic blocks in **SystemVerilog / Verilog** for FPGA.
- `src/bus-interfaces/` — low-level **AXI4 / FMC LPC / Ethernet** interfaces towards the
  embedded Linux host.
- `src/crypto-engines/` — hardware implementation of encryption and real-time signal
  mathematical pre-processing.
- `src/host-integration/` — drivers and interface on the host processor side.

## Key risks (RSK)

- Meeting FPGA timing at target frequency (mitigated by RTL testbench and constraints).
- HW/SW coherence of the AXI4 SG-DMA interface (mitigated by the ICD and VFIO).
- Key security and side channels (to be addressed from design stage).

## Milestones

1. Virtual test bench: RTL co-simulation + software reference model. ✅ done
2. Basic logic blocks + simulated AXI4 SG-DMA interface. ✅ done
3. Line-rate encryption engine validated in simulation. ✅ done
4. Integration on an embedded Linux host board (real benchmark). ⬜ pending (needs ZU3EG + Vivado)

## Implementation status (2026-11-28)

The crypto datapath is implemented in SystemVerilog under `src/crypto-engines/` and
validated bit-exact in simulation (Verilator + cocotb):

| Module | Role |
| --- | --- |
| `aes256_core.sv` | iterative AES-256 encrypt (15 cycles/block) |
| `ghash_core.sv` | pipelined GHASH GF(2^128) multiplier (CLMUL + reduction, 4 stages) |
| `ghash_accumulator.sv` | GHASH feedback accumulator |
| `aes256_gcm.sv` | AES-256-GCM datapath (encrypt + decrypt) |
| `aes256_gcm_saf.sv` | store-and-forward + fail-safe (REQ-FOG-SEC-002) |
| `aes256_gcm_axis.sv` | AXI4-Stream wrapper |
| `sg_dma.sv` | SG-DMA / descriptor-engine skeleton |
| `pl_mac.sv` | PL MAC skeleton (802.3x PAUSE + tx_er) |
| `fog_crypto_top.sv` | integration top |

Validation: bit-exact vs **NIST CAVP GCM AES-256** (full 3,933-vector corpus) +
pycryptodome sweep, plus store-and-forward fault injection. Cross-checked against the
vendored golden reference (BLu85 AES-256-GCM). See `src/crypto-engines/README.md` and
`testbench/golden_model_a/`.

Next: OOC synthesis on ZU3EG (script in `src/crypto-engines/synth/`), then on-board
benchmark (milestone 4).
