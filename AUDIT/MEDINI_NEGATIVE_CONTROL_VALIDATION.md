# Medini Negative-Control Validation Report

## 1. Why `TN` Was `0` Under `hitCount >= 1`
`evaluateMundaneChartDiagnostics()` emits broad daily planetary findings (e.g., Rahu/Ketu axis, Panchakam, or daily aspect alerts) on almost every calendar day. Consequently, `verifiedTrigger = triggeredRules.length >= 1` fired on **all** non-event control dates (`FP = 20, TN = 0, specificity = 0, FPR = 1.0`).

## 2. Balanced 1:1 Dataset (`N = 40`: `20` Positive + `20` Matched Negative Controls)
Matched non-event control dates (`NEGATIVE_CONTROL_DATES` in `src/medini/events/mediniBacktestEngine.ts`) span 1951–2023 across India, US, UK, and Japan.

### Confusion Matrices & Wilson 95% Confidence Intervals
| Rule / Filter | TP | FP | FN | TN | Precision (95% CI) | Recall | Specificity (95% CI) | Balanced Acc |
|---|---:|---:|---:|---:|---|---|---|---|
| **Any Rule (`hitCount >= 1`)** | 19 | 20 | 1 | 0 | `0.4872` `[0.3386, 0.6380]` | `0.9500` | `0.0000` `[0.0000, 0.1611]` | `0.4750` |
| **Multi-Factor (`hitCount >= 2`)** | 17 | 16 | 3 | 4 | `0.5152` `[0.3522, 0.6750]` | `0.8500` | `0.2000` `[0.0807, 0.4160]` | `0.5250` |
| **Navamsha (D9) 10H Stress** | 4 | 4 | 16 | 16 | `0.5000` `[0.2152, 0.7848]` | `0.2000` | `0.8000` `[0.5840, 0.9193]` | `0.5000` |
| **Chaldean 4-8-9 Pattern** | 3 | 2 | 17 | 18 | `0.6000` `[0.2307, 0.8824]` | `0.1500` | `0.9000` `[0.6990, 0.9721]` | `0.5250` |
| **Graha Yuddha (Planetary War)** | 4 | 2 | 16 | 18 | `0.6667` `[0.3000, 0.9032]` | `0.2000` | `0.9000` `[0.6990, 0.9721]` | `0.5500` |

### Chronological 3-Way Split (`multiFactorTrigger`)
- **Train (`< 1995`):** `TP=3, FP=8, FN=0, TN=1` — `balancedAccuracy = 0.5555`
- **Validation (`1995–2009`):** `TP=5, FP=3, FN=2, TN=2` — `balancedAccuracy = 0.5572`
- **Out-of-Sample Test (`>= 2010`):** `TP=9, FP=5, FN=1, TN=1` — `balancedAccuracy = 0.5333`

### Honest Conclusion
Balanced accuracy across `40` cases (`0.4750–0.5572`) is **near chance (`0.50`)** with wide 95% confidence intervals. **Predictive skill is not established** on this sample; Medini historical diagnostics must be presented strictly as classical research indicators, never as statistically validated forecasting.
