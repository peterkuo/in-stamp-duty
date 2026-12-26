# IN State Stamp Duty Calc (`in-stamp-duty`)

**Live App**: https://peterkuo.github.io/in-stamp-duty/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable property **Stamp Duty & Registration Fee Calculator** for major Indian states (`IN` region only). Compares **Female (Sole)**, **Joint (Male + Female)**, and **Male** ownership costs across **Maharashtra, Karnataka, Delhi, Tamil Nadu, Uttar Pradesh, and Gujarat**, including state-specific female rebates, caps, cesses, and registration fee rules.

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Calculations reflect publicly notified FY2025–2026 Indian state benchmarks (calculated on the higher of agreement value or Circle/Guidance/Ready Reckoner value). Confirm exact payable fees on your state IGRS portal or Sub-Registrar Office (SRO).

## Features

- **6 Major Indian States**:
  - **Maharashtra (MH)**: Mumbai (6% M / 5% F), Pune & Nagpur (7% M / 6% F), Rest of MH (5% M / 4% F); Registration 1% capped at ₹30,000 above ₹30 Lakh.
  - **Karnataka (KA)**: Slab-based Stamp Duty (2% ≤₹20L, 3% ≤₹45L, 5% >₹45L) + 10% Cess & 2% urban/BBMP surcharge on duty; flat 2% Registration Fee; no gender rebate.
  - **Delhi (DL)**: MCD (6% M / 4% F / 5% Joint) & NDMC (5.5% M / 3.5% F / 4.5% Joint); 1% Registration + ₹100 pasting fee.
  - **Tamil Nadu (TN)**: 7% Stamp Duty; 4% Registration Fee (3% for female sole buyers only up to ₹10 Lakh).
  - **Uttar Pradesh (UP)**: 7% Male; 1% Female rebate (6% F / 6.5% Joint) capped up to ₹1 Crore property value; 1% Registration Fee.
  - **Gujarat (GJ)**: 4.9% residential Stamp Duty; 1% Registration Fee waived to 0% for sole/all-female buyers.
- **Side-by-Side Ownership Comparison**: Instantly compares Male vs. Joint (M+F) vs. Female total charges and savings in Indian Rupee numbering (`en-IN` Lakhs/Crores).
- **100% Local & Offline**: Preferences and last entered values stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports English (`en`) and Hindi (`hi`) UI per `(A)`-class India-specific rules (`IN`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/in-stamp-duty/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
