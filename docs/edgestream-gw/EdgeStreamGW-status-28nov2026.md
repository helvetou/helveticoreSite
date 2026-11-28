# EdgeStream-GW — Project Status

**28 November 2026** · Helveticore OÜ (Tallinn, Estonia)

| | |
| --- | --- |
| **Project** | EdgeStream-GW — IoT Gateway & Edge Analytics |
| **Portfolio position** | Strategic triptych #1 (Smart Grid) |
| **Maturity** | CMMI-DEV Level 3 "Defined" |
| **Current milestone** | M8 — Edge Analytics PL (RTL done; on-board integration pending) |
| **Overall status** | ✅ Software milestones M0–M8 complete |
| **Hardware target** | Puzhi ZU2CG / ZU3EG (Zynq UltraScale+) |

---

## Status at a glance

| Area | State |
| --- | --- |
| Protocol adapters (Modbus RTU/TCP + DLMS/COSEM reference) | ✅ Done — 58 tests |
| Edge Analytics PS (aggregation / dedup) | ✅ Done — 19 tests |
| Virtual 50-meter test bench | ✅ Done — deterministic |
| −75 % volume-reduction KPI | ✅ Proven — measured **96.07 %** |
| Ingestion Core (async broker) | ✅ Done — 6 tests (lossless + back-pressure) |
| Northbound MQTT / Sparkplug B | ✅ Done — 7 tests (real-broker integration) |
| Store-and-Forward (SQLite) | ✅ Done — 6 tests (durable + ordered replay) |
| Local Action Engine (< 50 ms) | ✅ Done — 12 tests, measured max **0.48 ms** |
| Deployment (Docker / OTA) | ✅ Done — 8 validation tests |
| DLMS/COSEM adapter | ✅ Done — spec + reference adapter (A-XDR + OBIS) |
| Edge Analytics PL (FPGA) | 🟡 RTL + spec + cocotb + synth script done; on-board PS/PL pending |

**Bottom line:** EdgeStream-GW's software is complete and verified (116 Python tests +
5 cocotb tests). The only remaining work is **board-only**: run the Vivado OOC synthesis
and the PS/PL block-design on the Puzhi board (M8).

## Next steps (board / hardware)

1. Run `src/edge-analytics/pl/synth/synth_ooc.tcl` in Vivado (WNS @ ≥ 150 MHz, % LUT/FF).
2. Build the PS/PL block-design (AXI-Stream DMA + `breach` interrupt) + device tree.
3. On-board benchmark of the end-to-end < 50 ms loop (PL trigger → PS `ActionCommand`).
