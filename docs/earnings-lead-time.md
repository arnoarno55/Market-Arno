# Earnings lead-time test

## Question
Did a decline in S&P 500 earnings become publicly observable before a material S&P 500 market peak, and how often was that warning false? This is a historical test, not a live forecast.

## Data and rules
- Primary series: S&P 500 trailing four-quarter as-reported EPS, measured year over year, using dated release snapshots. Use completed reporting only; do not silently substitute interpolated history or current revisions. Track operating EPS and blended or forward estimates separately if added later.
- Comparison series: BEA aggregate US corporate profits after tax (CP), using ALFRED vintages; this is not S&P 500 EPS.
- Keep the period end, as-of/publication date, release type, source, units and vintage coverage for every observation. For date-only releases, a test may act no earlier than the next trading session; never backfill missing vintages.
- Freeze a primary rule before scoring: alert on a move from nonnegative to negative year-over-year earnings growth. A candidate hit requires a record-close peak subsequently followed by a decline of at least 20%, with the peak strictly after the alert and within six months. Match at most one alert to each peak; show the lead time as well as alerts with no matching peak and peaks without an alert. Exclude unresolved forward windows, report actual dates and sample counts, and compare with a simple base rate over the same eligible observation dates. Treat other thresholds/windows as secondary sensitivity checks.
- The replay chart shows only observations available at the slider date; the eventual peak and drawdown classification are retrospective labels, not inputs. Keep the indicator definitions extensible for yields and labor-market series.
- Do not publish proprietary earnings time series or workbook extracts until reuse rights are verified.

## First archive spot-check: 2020
The workbook places the pre-Covid S&P 500 closing peak on February 19, 2020. FactSet's January 24 report estimated blended Q4 2019 year-over-year earnings growth at -1.9%; its February 7 update reported +0.7% blended for the same quarter. The March 6 publication on Q1 2020 projected negative YoY earnings growth after the peak. These snapshots illustrate why estimates and their release dates matter. None is a completed as-reported trailing EPS observation, so do not score this example as a hit or miss for the primary test.

## Primary sources to follow
- [S&P DJI index data FAQ, Index Earnings download](https://www.spglobal.com/spdji/zh/documents/IndexSearchFAQ.pdf)
- [FactSet January 24 report](https://insight.factset.com/earnings-season-update-january-24-2020)
- [FactSet February 7 report](https://insight.factset.com/sp-500-reporting-earnings-growth-for-the-first-time-since-q4-2018)
- [FactSet March 6 report](https://insight.factset.com/sp-500-now-projected-to-report-a-yoy-decline-in-earnings-in-q1-2020)
- [ALFRED corporate profit vintages](https://alfred.stlouisfed.org/series?seid=CP)
- [Shiller long-run series and interpolation methodology](https://www.econ.yale.edu/~shiller/data.htm): useful for context, not a dated release archive.

Next: obtain a sufficiently continuous dated as-reported EPS archive, document coverage and permitted use, and run the pre-specified test. No validated hit rate yet.
