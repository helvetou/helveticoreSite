# NetSentry-IoT — Project Status

**28 November 2026** · Helveticore OÜ (Tallinn, Estonia)

| | |
| --- | --- |
| **Project** | NetSentry-IoT — Active network cybersecurity probe |
| **Portfolio position** | Strategic triptych #3 (NIS2 / GDPR security) |
| **Maturity** | CMMI-DEV Level 3 "Defined" |
| **Current phase** | MVP complete (spec Rev 1.0 + full pipeline) |
| **Overall status** | ✅ MVP implemented & verified · ⏳ Phase 2 hardening backlog |
| **Target** | Detection & isolation < 5 ms, no Cloud signature dependency |

---

## Status at a glance

| Area | State |
| --- | --- |
| CMMI L3 specification (Rev 1.0) | ✅ Done — 16 requirements, D-1…D-6, RTM |
| Protocol inspection (MQTT + HTTP, fail-fast) | ✅ Done |
| Anomaly detection (DoS + identity spoofing) | ✅ Done |
| Attack simulator (deterministic replay) | ✅ Done |
| Packet engine (capture + isolation) | ✅ Done — Scapy/nftables live + mock |
| NIS2/GDPR incident journal (JSONL, metadata-only) | ✅ Done |
| Probe pipeline (capture → decode → detect → isolate → log) | ✅ Done |
| Verification | ✅ 28 tests green |
| Zigbee decode + TCP reassembly | ⏳ Phase 2 |
| < 5 ms on-hardware benchmark | ⏳ Phase 2 (needs real interface/firewall) |

**Bottom line:** NetSentry-IoT's MVP is fully wired and test-first: a local probe that
decodes MQTT/HTTP, detects DoS and identity spoofing, isolates offenders, and writes a
NIS2/GDPR-compliant incident journal — with no Cloud dependency. 28 tests green.

## Next steps (Phase 2)

1. Exercise the live `ScapyCapture` / `NftIsolation` backends on a real interface/firewall.
2. Zigbee protocol inspection.
3. TCP reassembly of multi-segment messages.
4. < 5 ms end-to-end latency benchmark on hardware.
