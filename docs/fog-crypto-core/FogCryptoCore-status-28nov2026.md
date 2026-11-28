# Fog-Crypto Core — Project Status

**28 November 2026** · Helveticore OÜ (Tallinn, Estonia)

| | |
| --- | --- |
| **Project** | Fog-Crypto Core — FPGA hardware accelerator (HW/SW co-design) |
| **Portfolio position** | Strategic triptych #2 (security / crypto offload) |
| **Maturity** | CMMI-DEV Level 3 "Defined" |
| **Current phase** | M5 — crypto datapath complete; integration pending |
| **Overall status** | ✅ AES-256-GCM datapath bit-exact · 🟡 SG-DMA / MAC / board pending |
| **Hardware target** | AMD Xilinx Zynq UltraScale+ MPSoC — baseline ZU3EG |

---

## Status at a glance

| Area | State |
| --- | --- |
| Golden reference model A (BLu85 AES-256-GCM) | ✅ Vendored + validated |
| AES-256 core (iterative, 15 cyc/block) | ✅ Done — bit-exact |
| GCM datapath (GCTR + GHASH + tag) | ✅ Done |
| Pipelined GHASH (CLMUL + reduction, 4 stages) | ✅ Done |
| Store-and-forward + fail-safe (SEC-002) | ✅ Done — fault-injection tested |
| AXI4-Stream wrapper | ✅ Done |
| SG-DMA / descriptor-engine skeleton | 🟡 Skeleton (data path not wired) |
| PL MAC skeleton (802.3x PAUSE + tx_er) | 🟡 Skeleton (GMII/RGMII serialization pending) |
| OOC synthesis (ZU3EG) | 🟡 Script + XDC prepared (Vivado required) |
| On-board benchmark | ⬜ Not started |

**Bottom line:** the AES-256-GCM core is **bit-exact vs the full NIST CAVP GCM AES-256
corpus (3,933 vectors)** and cross-checked against the vendored golden reference. Remaining
work is integration (SG-DMA data path, PL MAC serialization) and board work (OOC synthesis,
on-board benchmark).

## Next steps

1. Run `src/crypto-engines/synth/synth_ooc.tcl` in Vivado → real WNS + % LUT/FF/DSP/BRAM.
2. Wire the SG-DMA data path to the AXI4-Stream crypto core.
3. Full GMII/RGMII serialization for the PL MAC.
4. On-board benchmark (ZU3EG + Vivado + embedded Linux host).
